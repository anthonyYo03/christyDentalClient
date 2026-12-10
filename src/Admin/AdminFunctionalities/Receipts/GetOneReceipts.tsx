import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link, useParams } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import { Receipt } from '../../../types/receipt'
import { saveReceiptPdf } from '../../../utils/saveReceiptPdf'
import './Receipts.css'

// The date comes as YYYY-MM-DD. Built from its parts so the timezone can never shift it by a day.
const formatDate = (date: string) => {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function GetOneReceipts() {
  const { id } = useParams()
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const fetchReceipt = async () => {
      try {
        const response = await axios.get<Receipt>(`${process.env.REACT_APP_BACKEND_URL}/api/receipts/getReceipt/${id}`, { withCredentials: true, signal: controller.signal })
        setReceipt(response.data)
        setLoading(false)
      } catch (err: any) {
        if (axios.isCancel(err)) return
        setError(err.response?.data?.message || 'Could not load this receipt.')
        setLoading(false)
        console.error(err)
      }
    }

    fetchReceipt()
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
        <div className="receipt-page">
          <Link to="/receipts" className="cd-back-link">&larr; Receipts</Link>

          {loading && (
            <div className="cd-spinner spinner-border" role="status">
              <span className="visually-hidden">Loading receipt...</span>
            </div>
          )}

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {receipt && (
            <>
              <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-4">
                <div className="receipt-title">
                  <h1 className="cd-page-title">Receipt #{receipt.receipt_number}</h1>
                  <p className="cd-eyebrow mb-0">Receipt details</p>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  <button type="button" className="btn btn-outline-secondary" onClick={() => saveReceiptPdf(receipt)}>
                    Save receipt as PDF
                  </button>
                  <Link to={`/receipts/${receipt.receipt_id}/edit`} className="btn btn-primary">
                    Edit
                  </Link>
                </div>
              </div>

              <dl className="cd-panel cd-details mb-4">
                <div className="cd-details-row">
                  <dt>Dentist</dt>
                  <dd>{receipt.dentist_name}</dd>
                </div>
                <div className="cd-details-row">
                  <dt>From</dt>
                  <dd>{receipt.receipt_from_date ? formatDate(receipt.receipt_from_date) : 'Not set'}</dd>
                </div>
                <div className="cd-details-row">
                  <dt>To</dt>
                  <dd>{receipt.receipt_to_date ? formatDate(receipt.receipt_to_date) : 'Not set'}</dd>
                </div>
              </dl>

              <h2 className="cd-section-title">Income</h2>

              <ul className="cd-panel receipt-lines">
                {receipt.ReceiptWorks.length === 0 && (
                  <li className="receipt-lines-row">
                    <span className="receipt-lines-calc">No income on this receipt yet. Add it from <Link to="/incomes/create">Income</Link>.</span>
                  </li>
                )}
                {receipt.ReceiptWorks.map(line => (
                  <li className="receipt-lines-row" key={line.receipt_work_id}>
                    <Link to={`/incomes/${line.receipt_work_id}`} className="receipt-lines-link">
                      <span className="receipt-lines-text">
                        <span className="receipt-lines-name">{line.patient_name || 'No patient name'} &middot; {line.work_name}</span>
                        <span className="receipt-lines-calc">
                          {line.quantity} &times; ${line.unit_price}{line.issued_date && <> &middot; {formatDate(line.issued_date)}</>}
                        </span>
                      </span>
                      <span className="receipt-lines-amount">${line.line_total}</span>
                    </Link>
                  </li>
                ))}
                <li className="receipt-lines-row receipt-lines-total">
                  <span>Total</span>
                  <span className="receipt-lines-amount">${receipt.receipt_total_amount}</span>
                </li>
              </ul>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
