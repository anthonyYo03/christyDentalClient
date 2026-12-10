import { Fragment, useEffect, useState } from 'react'
import axios from 'axios'
import { Link, useParams } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import { MonthSummary, ShareGroup, SummaryRow } from '../../../types/summary'
import { saveSummaryPdf } from '../../../utils/saveSummaryPdf'
import { formatAmount, monthName } from './GetSummary'
import './Summary.css'

// The date comes as YYYY-MM-DD. Built from its parts so the timezone can never shift it by a day.
const formatDate = (date: string) => {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// The month's lines, one group per day, so the date is written once for each day
const groupByDay = (rows: SummaryRow[]) => {
  const days: { day: string, rows: SummaryRow[] }[] = []
  rows.forEach(row => {
    const lastDay = days[days.length - 1]
    if (lastDay && lastDay.day === row.day) lastDay.rows.push(row)
    else days.push({ day: row.day, rows: [row] })
  })
  return days
}

// Income: patient, dentist, work, units x unit cost. Outcome: its title.
const describeRow = (row: SummaryRow) => {
  if (row.type === 'outcome') return row.title
  return [row.patient_name, row.dentist_name, row.work_name, `${row.quantity} × $${row.unit_price}`].filter(Boolean).join(' · ')
}

// e.g. Christy's dentists, or Owner not set
const groupLabel = (group: ShareGroup) => (group.owner ? `${group.owner}'s dentists` : 'Owner not set')

// e.g. 800.00 (80%)
const shareCell = (amount: number, percent: number | null) =>
  percent === null ? '-' : `${formatAmount(amount)} (${Math.round(percent * 100) / 100}%)`

export default function GetMonthSummary() {
  const { month } = useParams()
  const [summary, setSummary] = useState<MonthSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const fetchMonth = async () => {
      try {
        const response = await axios.get<MonthSummary>(`${process.env.REACT_APP_BACKEND_URL}/api/summary/month/${month}`, { withCredentials: true, signal: controller.signal })
        setSummary(response.data)
        setLoading(false)
      } catch (err: any) {
        if (axios.isCancel(err)) return
        setError(err.response?.data?.message || 'Could not load this month.')
        setLoading(false)
        console.error(err)
      }
    }

    fetchMonth()
    return () => controller.abort()
  }, [month])

  return (
    <div className="min-vh-100">
      <header className="cd-topbar">
        <div className="container">
          <img src={logo} alt="Christy Dental" className="cd-topbar-logo" />
        </div>
      </header>

      <main className="container py-5">
        <div className="summary-page">
          <Link to="/summary" className="cd-back-link">&larr; Summary</Link>

          {loading && (
            <div className="cd-spinner spinner-border" role="status">
              <span className="visually-hidden">Loading month...</span>
            </div>
          )}

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {summary && (
            <>
              <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-4">
                <div>
                  <h1 className="cd-page-title">{monthName(summary.month)}</h1>
                  <p className="cd-eyebrow mb-0">The balance starts at 0. Income adds to it, outcomes take away from it.</p>
                </div>
                <button type="button" className="btn btn-outline-secondary" onClick={() => saveSummaryPdf(summary)}>
                  Save summary as PDF
                </button>
              </div>

              <div className="cd-panel table-responsive summary-table-panel" role="region" aria-label={`Summary of ${monthName(summary.month)}`} tabIndex={0}>
                <table className="table summary-table mb-0">
                  <thead>
                    <tr>
                      <th scope="col">Date</th>
                      <th scope="col">Description</th>
                      <th scope="col" className="text-end">Debit</th>
                      <th scope="col" className="text-end">Credit</th>
                      <th scope="col" className="text-end">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupByDay(summary.rows).map(day => (
                      <Fragment key={day.day}>
                        {day.rows.map((row, index) => (
                          <tr key={`${row.type}-${row.id}`} className={index === 0 ? 'summary-day-start' : undefined}>
                            {index === 0 && (
                              <th scope="rowgroup" rowSpan={day.rows.length} className="summary-date">{formatDate(day.day)}</th>
                            )}
                            <td>
                              <Link to={row.type === 'income' ? `/incomes/${row.id}` : `/outcomes/${row.id}`} className="summary-description">
                                {describeRow(row)}
                              </Link>
                            </td>
                            <td className="text-end">{row.type === 'income' ? formatAmount(row.amount) : ''}</td>
                            <td className="text-end">{row.type === 'outcome' ? formatAmount(row.amount) : ''}</td>
                            <td className="text-end">{formatAmount(row.balance)}</td>
                          </tr>
                        ))}
                      </Fragment>
                    ))}

                    {summary.rows.length === 0 && (
                      <tr>
                        <td></td>
                        <td className="summary-empty" colSpan={4}>No income or outcomes this month.</td>
                      </tr>
                    )}
                  </tbody>
                  <tfoot>
                    <tr className="summary-total-row">
                      <td></td>
                      <th scope="row">Total</th>
                      <td className="text-end">{formatAmount(summary.total_income)}</td>
                      <td className="text-end">{formatAmount(summary.total_outcome)}</td>
                      <td className="text-end">{formatAmount(summary.closing_balance)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <h2 className="cd-section-title mt-5">Shares</h2>
              <div className="cd-panel table-responsive summary-table-panel" role="region" aria-label={`Shares of ${monthName(summary.month)}`} tabIndex={0}>
                <table className="table summary-table summary-shares-table mb-0">
                  <thead>
                    <tr>
                      <th scope="col">Dentists</th>
                      <th scope="col" className="text-end">Income</th>
                      <th scope="col" className="text-end">Outcomes</th>
                      <th scope="col" className="text-end">After outcomes</th>
                      <th scope="col" className="text-end">Christy</th>
                      <th scope="col" className="text-end">Patrick</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.shares.groups.map(group => (
                      <tr key={group.owner ?? 'none'}>
                        <th scope="row" className="summary-share-label">{groupLabel(group)}</th>
                        <td className="text-end">{formatAmount(group.income)}</td>
                        <td className="text-end">{formatAmount(group.outcome)}</td>
                        <td className="text-end">{formatAmount(group.net)}</td>
                        <td className="text-end">{shareCell(group.christy, group.christy_percent)}</td>
                        <td className="text-end">{shareCell(group.patrick, group.patrick_percent)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="summary-total-row">
                      <th scope="row">Total</th>
                      <td className="text-end">{formatAmount(summary.shares.total.income)}</td>
                      <td className="text-end">{formatAmount(summary.shares.total.outcome)}</td>
                      <td className="text-end">{formatAmount(summary.shares.total.net)}</td>
                      <td className="text-end">{formatAmount(summary.shares.total.christy)}</td>
                      <td className="text-end">{formatAmount(summary.shares.total.patrick)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <p className="cd-eyebrow summary-shares-note mt-2 mb-0">
                Split used since {monthName(summary.shares.start_month)}. All outcomes are taken from the income of Christy's dentists, then what is left is split.
                {summary.shares.groups.some(group => group.owner === null) && ' Some dentists have no owner yet: choose "Belongs to" on their page so their income is split.'}
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
