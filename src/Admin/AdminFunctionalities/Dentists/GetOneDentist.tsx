import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link, useParams } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import { Dentist } from '../../../types/dentist'
import './dentist.css'

export default function GetOneDentist() {
  const { id } = useParams()
  const [dentist, setDentist] = useState<Dentist | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const fetchDentist = async () => {
      try {
        const response = await axios.get<Dentist>(`${process.env.REACT_APP_BACKEND_URL}/api/dentists/getOneDentist/${id}`, { withCredentials: true, signal: controller.signal })
        setDentist(response.data)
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

  return (
    <div className="min-vh-100">
      <header className="cd-topbar">
        <div className="container">
          <img src={logo} alt="Christy Dental" className="cd-topbar-logo" />
        </div>
      </header>

      <main className="container py-5">
        <div className="dentist-page">
          <Link to="/dentists" className="cd-back-link">&larr; Dentists</Link>

          {loading && (
            <div className="cd-spinner spinner-border" role="status">
              <span className="visually-hidden">Loading dentist...</span>
            </div>
          )}

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {dentist && (
            <>
              <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-4">
                <div className="dentist-title">
                  <h1 className="cd-page-title">{dentist.dentist_name}</h1>
                  <p className="cd-eyebrow mb-0">Dentist details</p>
                </div>
                <Link to={`/dentists/${dentist.dentist_id}/edit`} className="btn btn-primary">
                  Edit
                </Link>
              </div>

              <dl className="cd-panel dentist-details">
                <div className="dentist-details-row">
                  <dt>Name</dt>
                  <dd>{dentist.dentist_name}</dd>
                </div>
                <div className="dentist-details-row">
                  <dt>Belongs to</dt>
                  <dd>{dentist.owner ?? 'Not set'}</dd>
                </div>
              </dl>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
