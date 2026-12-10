import { useEffect, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import { Share, SharesResponse } from '../../../types/share'
import { monthName } from './ShareForm'
import './shares.css'

// e.g. 80.00 -> 80
const percent = (value: string | number) => `${Math.round(Number(value) * 100) / 100}%`

// One split: who takes what for Christy's dentists and for Patrick's
export function ShareSplit({ share }: { share: Share }) {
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

export default function GetAllShares() {
  const [data, setData] = useState<SharesResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState<number | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    const fetchShares = async () => {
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

    fetchShares()
    return () => controller.abort()
  }, [])

  // Only a split that has not started yet, or starts this month, can be deleted. The first one always stays.
  const handleDelete = async (share: Share) => {
    if (!window.confirm(`Delete the split starting ${monthName(share.start_month)}?`)) return
    setDeletingId(share.share_id)
    try {
      await axios.delete(`${process.env.REACT_APP_BACKEND_URL}/api/shares/deleteShare/${share.share_id}`, { withCredentials: true })
      toast.success('Split deleted')
      setData(current => current && { ...current, shares: current.shares.filter(item => item.share_id !== share.share_id) })
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not delete this split.')
      console.error(err)
    }
    setDeletingId(null)
  }

  const current = data && (data.shares.find(share => share.start_month <= data.this_month) ?? data.shares[data.shares.length - 1])
  const firstShareId = data?.shares[data.shares.length - 1]?.share_id

  return (
    <div className="min-vh-100">
      <header className="cd-topbar">
        <div className="container">
          <img src={logo} alt="Christy Dental" className="cd-topbar-logo" />
        </div>
      </header>

      <main className="container py-5 cd-page-with-fab">
        <div className="share-page">
          <Link to="/adminDashboard" className="cd-back-link">&larr; Dashboard</Link>

          <div className="mb-4">
            <h1 className="cd-page-title">Shares</h1>
            <p className="cd-eyebrow mb-0">How Christy and Patrick split the income of their dentists</p>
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
                <ShareSplit share={current} />
                <p className="cd-eyebrow mt-3 mb-0">Since {monthName(current.start_month)}</p>
              </div>

              <h2 className="cd-section-title">All splits</h2>
              <ul className="cd-panel list-unstyled mb-0">
                {data.shares.map(share => {
                  const canDelete = share.share_id !== firstShareId && share.start_month >= data.this_month
                  return (
                    <li className="share-history-item" key={share.share_id}>
                      <div className="share-history-head">
                        <span className="share-history-month">
                          From {monthName(share.start_month)}
                          {share.share_id === current.share_id && <span className="share-badge">Now</span>}
                          {share.start_month > data.this_month && <span className="share-badge">Upcoming</span>}
                        </span>
                        {canDelete && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            onClick={() => handleDelete(share)}
                            disabled={deletingId === share.share_id}
                          >
                            {deletingId === share.share_id ? 'Deleting...' : 'Delete'}
                          </button>
                        )}
                      </div>
                      <ShareSplit share={share} />
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </div>
      </main>

      <Link to="/shares/create" className="cd-fab" aria-label="Change shares" title="Change shares">+</Link>
    </div>
  )
}
