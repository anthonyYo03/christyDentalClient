import { useEffect, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import { ShareData, SharesResponse } from '../../../types/share'
import ShareForm from './ShareForm'
import './shares.css'

// Drops the trailing zeros the database adds, e.g. 80.00 -> 80
const cleanPercent = (value: string) => String(Number(value))

export default function CreateShare() {
  const navigate = useNavigate()
  const [share, setShare] = useState<ShareData | null>(null)
  const [thisMonth, setThisMonth] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // Starts from this month, with the split used now
  useEffect(() => {
    const controller = new AbortController()

    const fetchShares = async () => {
      try {
        const response = await axios.get<SharesResponse>(`${process.env.REACT_APP_BACKEND_URL}/api/shares/getShares`, { withCredentials: true, signal: controller.signal })
        const { this_month, shares } = response.data
        const current = shares.find(item => item.start_month <= this_month) ?? shares[shares.length - 1]
        setThisMonth(this_month)
        setShare({
          start_month: this_month,
          christy_dentists_christy_percent: cleanPercent(current.christy_dentists_christy_percent),
          patrick_dentists_patrick_percent: cleanPercent(current.patrick_dentists_patrick_percent),
        })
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

  const handleCreate = async (newShare: ShareData) => {
    setSaving(true)
    try {
      await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/shares/createShare`, newShare, { withCredentials: true })
      toast.success('Shares saved!')
      navigate('/shares', { replace: true })
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not save the shares.')
      console.error(err)
      setSaving(false)
    }
  }

  return (
    <div className="min-vh-100">
      <header className="cd-topbar">
        <div className="container">
          <img src={logo} alt="Christy Dental" className="cd-topbar-logo" />
        </div>
      </header>

      <main className="container py-5">
        <div className="share-page">
          <Link to="/shares" className="cd-back-link">&larr; Shares</Link>

          <div className="mb-4">
            <h1 className="cd-page-title">Change Shares</h1>
            <p className="cd-eyebrow mb-0">The new split counts from the month you choose</p>
          </div>

          {loading && (
            <div className="cd-spinner spinner-border" role="status">
              <span className="visually-hidden">Loading shares...</span>
            </div>
          )}

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {share && (
            <ShareForm
              share={share}
              setShare={setShare}
              thisMonth={thisMonth}
              onSubmit={handleCreate}
              saving={saving}
              submitLabel="Save Shares"
              savingLabel="Saving..."
              cancelTo="/shares"
            />
          )}
        </div>
      </main>
    </div>
  )
}
