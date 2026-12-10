import  { useEffect, useState } from 'react'
import axios from 'axios'
import { Link, useParams } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import { Work } from '../../../types/work'
import './works.css'

export default function GetOneWork() {
  const { id } = useParams()
  const [work, setWork] = useState<Work | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const fetchWork = async () => {
      try {
        const response = await axios.get<Work>(`${process.env.REACT_APP_BACKEND_URL}/api/work/getOneWork/${id}`, { withCredentials: true, signal: controller.signal })
        setWork(response.data)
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

  return (
    <div className="min-vh-100">
      <header className="cd-topbar">
        <div className="container">
          <img src={logo} alt="Christy Dental" className="cd-topbar-logo" />
        </div>
      </header>

      <main className="container py-5">
        <div className="work-page">
          <Link to="/work" className="cd-back-link">&larr; Work</Link>

          {loading && (
            <div className="cd-spinner spinner-border" role="status">
              <span className="visually-hidden">Loading work...</span>
            </div>
          )}

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {work && (
            <>
              <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-4">
                <div className="work-title">
                  <h1 className="cd-page-title">{work.work_name}</h1>
                  <p className="cd-eyebrow mb-0">Work details</p>
                </div>
                <Link to={`/work/${work.work_id}/edit`} className="btn btn-primary">
                  Edit
                </Link>
              </div>

              <dl className="cd-panel cd-details">
                <div className="cd-details-row">
                  <dt>Name</dt>
                  <dd>{work.work_name}</dd>
                </div>
                <div className="cd-details-row">
                  <dt>Unit Price</dt>
                  <dd>{work.unit_price !== null ? `$${work.unit_price}` : 'Not set'}</dd>
                </div>
              </dl>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
