import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link, useParams } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import { Income } from '../../../types/income'
import './incomes.css'

// The date comes as YYYY-MM-DD. Built from its parts so the timezone can never shift it by a day.
const formatDate = (date: string) => {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function GetOneIncome() {
  const { id } = useParams()
  const [income, setIncome] = useState<Income | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const fetchIncome = async () => {
      try {
        const response = await axios.get<Income>(`${process.env.REACT_APP_BACKEND_URL}/api/incomes/getOneIncome/${id}`, { withCredentials: true, signal: controller.signal })
        setIncome(response.data)
        setLoading(false)
      } catch (err: any) {
        if (axios.isCancel(err)) return
        setError(err.response?.data?.message || 'Could not load this income.')
        setLoading(false)
        console.error(err)
      }
    }

    fetchIncome()
    return () => controller.abort()
  }, [id])

  return (
    <div className="min-vh-100">
      <header className="cd-topbar">
        <div className="container">
          <img src={logo} alt="Christy Dental" className="cd-topbar-logo" />
        </div>
      </header>

      <main className="container py-5">
        <div className="income-page">
          <Link to="/incomes" className="cd-back-link">&larr; Income</Link>

          {loading && (
            <div className="cd-spinner spinner-border" role="status">
              <span className="visually-hidden">Loading income...</span>
            </div>
          )}

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {income && (
            <>
              <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-4">
                <div className="income-title">
                  <h1 className="cd-page-title">{income.patient_name}</h1>
                  <p className="cd-eyebrow mb-0">Income details</p>
                </div>
                <Link to={`/incomes/${income.income_id}/edit`} className="btn btn-primary">
                  Edit
                </Link>
              </div>

              <dl className="cd-panel cd-details">
                <div className="cd-details-row">
                  <dt>Patient Name</dt>
                  <dd>{income.patient_name}</dd>
                </div>
                <div className="cd-details-row">
                  <dt>Dentist</dt>
                  <dd>{income.dentist_name}</dd>
                </div>
                <div className="cd-details-row">
                  <dt>Receipt</dt>
                  <dd><Link to={`/receipts/${income.receipt_id}`}>Receipt #{income.receipt_number}</Link></dd>
                </div>
                <div className="cd-details-row">
                  <dt>Type of Work</dt>
                  <dd>{income.work_name}</dd>
                </div>
                <div className="cd-details-row">
                  <dt>Units</dt>
                  <dd>{income.quantity}</dd>
                </div>
                <div className="cd-details-row">
                  <dt>Unit Cost</dt>
                  <dd>${income.unit_price}</dd>
                </div>
                <div className="cd-details-row">
                  <dt>Amount</dt>
                  <dd>${income.line_total}</dd>
                </div>
                <div className="cd-details-row">
                  <dt>Issued Date</dt>
                  <dd>{income.issued_date ? formatDate(income.issued_date) : 'Not set'}</dd>
                </div>
              </dl>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
