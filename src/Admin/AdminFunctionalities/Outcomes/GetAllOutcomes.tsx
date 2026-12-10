import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import SearchSelect from '../../../components/SearchSelect'
import { Outcome } from '../../../types/outcome'
import './outcomes.css'

interface OutcomeDay {
  key: string,
  label: string,
  outcomes: Outcome[]
}

// The day in the user's own timezone, e.g. 2026-12-8, so a late evening outcome stays on its day
const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`

// e.g. Today (8 Dec 2026), Yesterday (7 Dec 2026), 6 Dec 2026
const dayLabel = (date: Date) => {
  const formatted = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)

  if (dayKey(date) === dayKey(today)) return `Today (${formatted})`
  if (dayKey(date) === dayKey(yesterday)) return `Yesterday (${formatted})`
  return formatted
}

// The server sends outcomes newest first, so each day's outcomes come one after another
const groupByDay = (outcomes: Outcome[]) => {
  const days: OutcomeDay[] = []
  outcomes.forEach(outcome => {
    const createdAt = new Date(outcome.createdAt)
    const key = dayKey(createdAt)
    const lastDay = days[days.length - 1]
    if (lastDay && lastDay.key === key) {
      lastDay.outcomes.push(outcome)
    } else {
      days.push({ key, label: dayLabel(createdAt), outcomes: [outcome] })
    }
  })
  return days
}

export default function GetAllOutcomes() {
  const navigate = useNavigate()
  const [outcomes, setOutcomes] = useState<Outcome[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const fetchOutcomes = async () => {
      try {
        const response = await axios.get<Outcome[]>(`${process.env.REACT_APP_BACKEND_URL}/api/outcomes/getOutcomes`, { withCredentials: true, signal: controller.signal })
        setOutcomes(response.data)
        setLoading(false)
      } catch (err: any) {
        if (axios.isCancel(err)) return
        setError(err.response?.data?.message || 'Could not load outcomes.')
        setLoading(false)
        console.error(err)
      }
    }

    fetchOutcomes()
    return () => controller.abort()
  }, [])

  return (
    <div className="min-vh-100">
      <header className="cd-topbar">
        <div className="container">
          <img src={logo} alt="Christy Dental" className="cd-topbar-logo" />
        </div>
      </header>

      <main className="container py-5 cd-page-with-fab">
        <div className="outcome-page">
          <Link to="/adminDashboard" className="cd-back-link">&larr; Dashboard</Link>

          <div className="mb-4">
            <h1 className="cd-page-title">Outcomes</h1>
            <p className="cd-eyebrow mb-0">Select an outcome to see its details</p>
          </div>

          {loading && (
            <div className="cd-spinner spinner-border" role="status">
              <span className="visually-hidden">Loading outcomes...</span>
            </div>
          )}

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {!loading && !error && outcomes.length === 0 && (
            <p className="cd-empty-state">No outcomes yet. Press + to add your first one.</p>
          )}

          {outcomes.length > 0 && (
            <div className="mb-3">
              <label htmlFor="outcome_search" className="form-label">Search outcomes</label>
              <SearchSelect
                id="outcome_search"
                value=""
                options={outcomes.map(outcome => ({ value: String(outcome.outcome_id), label: outcome.title }))}
                onChange={outcomeId => navigate(`/outcomes/${outcomeId}`)}
                placeholder="Search by title"
                noMatchText="No outcome found"
              />
            </div>
          )}

          {groupByDay(outcomes).map(day => (
            <section key={day.key} className="outcome-day">
              <h2 className="outcome-day-title">{day.label}</h2>
              <ul className="cd-list">
                {day.outcomes.map(outcome => (
                  <li key={outcome.outcome_id}>
                    <Link to={`/outcomes/${outcome.outcome_id}`} className="cd-list-row">
                      <span className="cd-list-row-title">{outcome.title}</span>
                      <span className="cd-list-row-arrow" aria-hidden="true">&rarr;</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>

      <Link to="/outcomes/create" className="cd-fab" aria-label="Add outcome" title="Add outcome">+</Link>
    </div>
  )
}
