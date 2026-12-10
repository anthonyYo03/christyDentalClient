import { useEffect, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Link, useNavigate, useParams } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import { Dentist, DentistData } from '../../../types/dentist'
import DentistForm from './DentistForm'
import './dentist.css'

export default function EditDentist() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [dentist, setDentist] = useState<DentistData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    const fetchDentist = async () => {
      try {
        const response = await axios.get<Dentist>(`${process.env.REACT_APP_BACKEND_URL}/api/dentists/getOneDentist/${id}`, { withCredentials: true, signal: controller.signal })
        const { dentist_name, owner } = response.data
        setDentist({ dentist_name, owner: owner ?? '' })
        setLoading(false)
      } catch (err: any) {
        if (axios.isCancel(err)) return
        setError(err.response?.data?.message || 'Could not load this dentist.')
        setLoading(false)
        console.error(err)
      }
    }

    fetchDentist()
    return () => controller.abort()
  }, [id])

  const handleUpdate = async (updatedDentist: DentistData) => {
    setSaving(true)
    try {
      await axios.put(`${process.env.REACT_APP_BACKEND_URL}/api/dentists/updateDentist/${id}`, updatedDentist, { withCredentials: true })
      toast.success('Dentist updated!')
      navigate(`/dentists/${id}`, { replace: true })
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not update the dentist.')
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
        <div className="dentist-page">
          <Link to={`/dentists/${id}`} className="cd-back-link">&larr; Dentist details</Link>

          <div className="mb-4">
            <h1 className="cd-page-title">Edit Dentist</h1>
            <p className="cd-eyebrow mb-0">All fields are required</p>
          </div>

          {loading && (
            <div className="cd-spinner spinner-border" role="status">
              <span className="visually-hidden">Loading dentist...</span>
            </div>
          )}

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {dentist && (
            <DentistForm
              dentist={dentist}
              setDentist={setDentist}
              onSubmit={handleUpdate}
              saving={saving}
              submitLabel="Save Changes"
              savingLabel="Saving..."
              cancelTo={`/dentists/${id}`}
            />
          )}
        </div>
      </main>
    </div>
  )
}
