import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import { Share, SharesResponse } from '../../../types/share'
import './ObserverShares.css'

// e.g. 2027-02 -> February 2027
const observerMonthName = (month: string) => {
  const [year, monthNumber] = month.split('-').map(Number)
  return new Date(year, monthNumber - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

// e.g. 80.00 -> 80
const percent = (value: string | number) => `${Math.round(Number(value) * 100) / 100}%`

// One split: who takes what for Christy's dentists and for Patrick's
function ObserverShareSplit({ share }: { share: Share }) {
  const christyPercent = Number(share.christy_dentists_christy_percent)
  const patrickPercent = Number(share.patrick_dentists_patrick_percent)
  return (
    <div className="share-split">
      <div className="share-split-row">
        <span className="share-split-label">Christy's dentists</span>
        <span className="share-split-values">Christy <strong>{percent(christyPercent)}</strong> &middot; Patrick <strong>{percent(100 - christyPercent)}</strong></span>
      </div>
      <div className="share-split-row">
        <span className="share-split-label">Patrick's dentists</span>
        <span className="share-split-values">Christy <strong>{percent(100 - patrickPercent)}</strong> &middot; Patrick <strong>{percent(patrickPercent)}</strong></span>
      </div>
    </div>
  )
}

// Read only: only an admin can change the shares
export default function ObserverGetAllShares() {
  const [data, setData] = useState<SharesResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const observerFetchShares = async () => {
      try {
        const response = await axios.get<SharesResponse>(`${process.env.REACT_APP_BACKEND_URL}/api/shares/getShares`, { withCredentials: true, signal: controller.signal })
        setData(response.data)
        setLoading(false)
      } catch (err: any) {
        if (axios.isCancel(err)) return
        setError(err.response?.data?.message || 'Could not load the shares.')
        setLoading(false)
        console.error(err)
      }
    }

    observerFetchShares()
    return () => controller.abort()
  }, [])

  const current = data && (data.shares.find(share => share.start_month <= data.this_month) ?? data.shares[data.shares.length - 1])

  return (
    <div className="min-vh-100">
      <header className="cd-topbar">
        <div className="container">
          <img src={logo} alt="Christy Dental" className="cd-topbar-logo" />
        </div>
      </header>

      <main className="container py-5">
        <div className="share-page">
          <Link to="/observerDashboard" className="cd-back-link">&larr; Dashboard</Link>

          <div className="mb-4">
            <h1 className="cd-page-title">Shares</h1>
            <p className="cd-eyebrow mb-0">How Christy and Patrick split the income of their dentists. Only an admin can change it.</p>
          </div>

          {loading && (
            <div className="cd-spinner spinner-border" role="status">
              <span className="visually-hidden">Loading shares...</span>
            </div>
          )}

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {data && current && (
            <>
              <h2 className="cd-section-title">Now</h2>
              <div className="cd-panel mb-5">
                <ObserverShareSplit share={current} />
                <p className="cd-eyebrow mt-3 mb-0">Since {observerMonthName(current.start_month)}</p>
              </div>

              <h2 className="cd-section-title">All splits</h2>
              <ul className="cd-panel list-unstyled mb-0">
                {data.shares.map(share => (
                  <li className="share-history-item" key={share.share_id}>
                    <div className="share-history-head">
                      <span className="share-history-month">
                        From {observerMonthName(share.start_month)}
                        {share.share_id === current.share_id && <span className="share-badge">Now</span>}
                        {share.start_month > data.this_month && <span className="share-badge">Upcoming</span>}
                      </span>
                    </div>
                    <ObserverShareSplit share={share} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
