import { useEffect, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Link, useNavigate, useParams } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import { Work, WorkData } from '../../../types/work'
import WorkForm from './WorkForm'
import './works.css'

export default function EditWork() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [work, setWork] = useState<WorkData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    const fetchWork = async () => {
      try {
        const response = await axios.get<Work>(`${process.env.REACT_APP_BACKEND_URL}/api/work/getOneWork/${id}`, { withCredentials: true, signal: controller.signal })
        const { work_name, unit_price } = response.data
        setWork({ work_name, unit_price: unit_price ?? '' })
        setLoading(false)
      } catch (err: any) {
        if (axios.isCancel(err)) return
        setError(err.response?.data?.message || 'Could not load this work.')
        setLoading(false)
        console.error(err)
      }
    }

    fetchWork()
    return () => controller.abort()
  }, [id])

  const handleUpdate = async (updatedWork: WorkData) => {
    setSaving(true)
    try {
      await axios.put(`${process.env.REACT_APP_BACKEND_URL}/api/work/updateWork/${id}`, updatedWork, { withCredentials: true })
      toast.success('Work updated!')
      navigate(`/work/${id}`, { replace: true })
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not update the work.')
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
        <div className="work-page">
          <Link to={`/work/${id}`} className="cd-back-link">&larr; Work details</Link>

          <div className="mb-4">
            <h1 className="cd-page-title">Edit Work</h1>
            <p className="cd-eyebrow mb-0">All fields are required</p>
          </div>

          {loading && (
            <div className="cd-spinner spinner-border" role="status">
              <span className="visually-hidden">Loading work...</span>
            </div>
          )}

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {work && (
            <WorkForm
              work={work}
              setWork={setWork}
              onSubmit={handleUpdate}
              saving={saving}
              submitLabel="Save Changes"
              savingLabel="Saving..."
              cancelTo={`/work/${id}`}
            />
          )}
        </div>
      </main>
    </div>
  )
}
