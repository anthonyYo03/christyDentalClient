import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import { SummaryMonth } from '../../../types/summary'
import './ObserverSummary.css'

// e.g. 2026-12 -> December 2026
export const monthName = (month: string) => {
  const [year, monthNumber] = month.split('-').map(Number)
  return new Date(year, monthNumber - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

// e.g. 1,480.00 and −30.00 (a real minus sign: the font's hyphen is slanted)
export const formatAmount = (amount: number) =>
  amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace('-', '−')

export default function ObserverGetSummary() {
  const [months, setMonths] = useState<SummaryMonth[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const observerFetchMonths = async () => {
      try {
        const response = await axios.get<SummaryMonth[]>(`${process.env.REACT_APP_BACKEND_URL}/api/summary/months`, { withCredentials: true, signal: controller.signal })
        setMonths(response.data)
        setLoading(false)
      } catch (err: any) {
        if (axios.isCancel(err)) return
        setError(err.response?.data?.message || 'Could not load the summary.')
        setLoading(false)
        console.error(err)
      }
    }

    observerFetchMonths()
    return () => controller.abort()
  }, [])

  return (
    <div className="min-vh-100">
      <header className="cd-topbar">
        <div className="container">
          <img src={logo} alt="Christy Dental" className="cd-topbar-logo" />
        </div>
      </header>

      <main className="container py-5">
        <div className="summary-page summary-months-page">
          <Link to="/observerDashboard" className="cd-back-link">&larr; Dashboard</Link>

          <div className="mb-4">
            <h1 className="cd-page-title">Summary</h1>
            <p className="cd-eyebrow mb-0">Select a month to see its income and outcomes</p>
          </div>

          {loading && (
            <div className="cd-spinner spinner-border" role="status">
              <span className="visually-hidden">Loading summary...</span>
            </div>
          )}

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {!loading && !error && months.length === 0 && (
            <p className="cd-empty-state">Nothing yet. Months appear here once you add income or outcomes.</p>
          )}

          {months.length > 0 && (
            <ul className="cd-list">
              {months.map(month => (
                <li key={month.month}>
                  <Link to={`/observer/summary/${month.month}`} className="cd-list-row">
                    <span className="summary-month-text">
                      <span className="cd-list-row-title">{monthName(month.month)}</span>
                      <span className="summary-month-balance">Balance {formatAmount(month.closing_balance)}</span>
                    </span>
                    <span className="cd-list-row-arrow" aria-hidden="true">&rarr;</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  )
}
