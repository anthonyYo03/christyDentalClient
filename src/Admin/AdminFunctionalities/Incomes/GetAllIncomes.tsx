import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import SearchSelect from '../../../components/SearchSelect'
import { Income } from '../../../types/income'
import './incomes.css'

interface IncomeDay {
  key: string,
  label: string,
  incomes: Income[]
}

// The day in the user's own timezone, e.g. 2026-12-8, so a late evening income stays on its day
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

// The server sends incomes newest first, so each day's incomes come one after another
const groupByDay = (incomes: Income[]) => {
  const days: IncomeDay[] = []
  incomes.forEach(income => {
    const createdAt = new Date(income.createdAt)
    const key = dayKey(createdAt)
    const lastDay = days[days.length - 1]
    if (lastDay && lastDay.key === key) {
      lastDay.incomes.push(income)
    } else {
      days.push({ key, label: dayLabel(createdAt), incomes: [income] })
    }
  })
  return days
}

export default function GetAllIncomes() {
  const navigate = useNavigate()
  const [incomes, setIncomes] = useState<Income[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const fetchIncomes = async () => {
      try {
        const response = await axios.get<Income[]>(`${process.env.REACT_APP_BACKEND_URL}/api/incomes/getIncomes`, { withCredentials: true, signal: controller.signal })
        setIncomes(response.data)
        setLoading(false)
      } catch (err: any) {
        if (axios.isCancel(err)) return
        setError(err.response?.data?.message || 'Could not load income.')
        setLoading(false)
        console.error(err)
      }
    }

    fetchIncomes()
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
        <div className="income-page">
          <Link to="/adminDashboard" className="cd-back-link">&larr; Dashboard</Link>

          <div className="mb-4">
            <h1 className="cd-page-title">Income</h1>
            <p className="cd-eyebrow mb-0">Select an income to see its details</p>
          </div>

          {loading && (
            <div className="cd-spinner spinner-border" role="status">
              <span className="visually-hidden">Loading income...</span>
            </div>
          )}

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {!loading && !error && incomes.length === 0 && (
            <p className="cd-empty-state">No income yet. Press + to add your first one.</p>
          )}

          {incomes.length > 0 && (
            <div className="mb-3">
              <label htmlFor="income_search" className="form-label">Search income</label>
              <SearchSelect
                id="income_search"
                value=""
                options={incomes.map(income => ({ value: String(income.income_id), label: `${income.patient_name} - ${income.dentist_name}`, searchText: `${income.patient_name} ${income.dentist_name}` }))}
                onChange={incomeId => navigate(`/incomes/${incomeId}`)}
                placeholder="Search by patient or dentist"
                noMatchText="No income found"
              />
            </div>
          )}

          {groupByDay(incomes).map(day => (
            <section key={day.key} className="income-day">
              <h2 className="income-day-title">{day.label}</h2>
              <ul className="cd-list">
                {day.incomes.map(income => (
                  <li key={income.income_id}>
                    <Link to={`/incomes/${income.income_id}`} className="cd-list-row">
                      <span className="income-row-text">
                        <span className="cd-list-row-title">{income.patient_name}</span>
                        <span className="income-row-details">{income.dentist_name} &middot; {income.work_name} &middot; ${income.line_total}</span>
                      </span>
                      <span className="cd-list-row-arrow" aria-hidden="true">&rarr;</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>

      <Link to="/incomes/create" className="cd-fab" aria-label="Add income" title="Add income">+</Link>
    </div>
  )
}
