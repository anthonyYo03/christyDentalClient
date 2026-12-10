import { useEffect, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Link, useNavigate, useParams } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import { Outcome, OutcomeData } from '../../../types/outcome'
import OutcomeForm from './OutcomeForm'
import './outcomes.css'

export default function EditOutcome() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [outcome, setOutcome] = useState<OutcomeData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    const fetchOutcome = async () => {
      try {
        const response = await axios.get<Outcome>(`${process.env.REACT_APP_BACKEND_URL}/api/outcomes/getOneOutcome/${id}`, { withCredentials: true, signal: controller.signal })
        const { title, price, issued_date } = response.data
        setOutcome({ title, price, issued_date })
        setLoading(false)
      } catch (err: any) {
        if (axios.isCancel(err)) return
        setError(err.response?.data?.message || 'Could not load this outcome.')
        setLoading(false)
        console.error(err)
      }
    }

    fetchOutcome()
    return () => controller.abort()
  }, [id])

  const handleUpdate = async (updatedOutcome: OutcomeData) => {
    setSaving(true)
    try {
      await axios.put(`${process.env.REACT_APP_BACKEND_URL}/api/outcomes/updateOutcome/${id}`, updatedOutcome, { withCredentials: true })
      toast.success('Outcome updated!')
      navigate(`/outcomes/${id}`, { replace: true })
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not update the outcome.')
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
        <div className="outcome-page">
          <Link to={`/outcomes/${id}`} className="cd-back-link">&larr; Outcome details</Link>

          <div className="mb-4">
            <h1 className="cd-page-title">Edit Outcome</h1>
            <p className="cd-eyebrow mb-0">All fields are required</p>
          </div>

          {loading && (
            <div className="cd-spinner spinner-border" role="status">
              <span className="visually-hidden">Loading outcome...</span>
            </div>
          )}

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {outcome && (
            <OutcomeForm
              outcome={outcome}
              setOutcome={setOutcome}
              onSubmit={handleUpdate}
              saving={saving}
              submitLabel="Save Changes"
              savingLabel="Saving..."
              cancelTo={`/outcomes/${id}`}
            />
          )}
        </div>
      </main>
    </div>
  )
}
