import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import SearchSelect from '../../../components/SearchSelect'
import { Dentist } from '../../../types/dentist'
import './dentist.css'

export default function GetAllDentists() {
  const navigate = useNavigate()
  const [dentists, setDentists] = useState<Dentist[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const fetchDentists = async () => {
      try {
        const response = await axios.get<Dentist[]>(`${process.env.REACT_APP_BACKEND_URL}/api/dentists/getAllDentists`, { withCredentials: true, signal: controller.signal })
        setDentists(response.data)
        setLoading(false)
      } catch (err: any) {
        if (axios.isCancel(err)) return
        setError(err.response?.data?.message || 'Could not load dentists.')
        setLoading(false)
        console.error(err)
      }
    }

    fetchDentists()
    return () => controller.abort()
  }, [])

  return (
    <div className="min-vh-100">
      <header className="cd-topbar">
        <div className="container">
          <img src={logo} alt="Christy Dental" className="cd-topbar-logo" />
        </div>
      </header>

      <main className="container py-5 cd-page-with-fab">
        <div className="dentist-page">
          <Link to="/adminDashboard" className="cd-back-link">&larr; Dashboard</Link>

          <div className="mb-4">
            <h1 className="cd-page-title">Dentists</h1>
            <p className="cd-eyebrow mb-0">Select a dentist to see their details</p>
          </div>

          {loading && (
            <div className="cd-spinner spinner-border" role="status">
              <span className="visually-hidden">Loading dentists...</span>
            </div>
          )}

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {!loading && !error && dentists.length === 0 && (
            <p className="cd-empty-state">No dentists yet. Press + to add your first one.</p>
          )}

          {dentists.length > 0 && (
            <div className="mb-3">
              <label htmlFor="dentist_search" className="form-label">Search dentists</label>
              <SearchSelect
                id="dentist_search"
                value=""
                options={dentists.map(dentist => ({ value: String(dentist.dentist_id), label: dentist.dentist_name }))}
                onChange={selectedId => navigate(`/dentists/${selectedId}`)}
                placeholder="Search by dentist name"
                noMatchText="No dentists found"
              />
            </div>
          )}

          {dentists.length > 0 && (
            <ul className="cd-list">
              {dentists.map(dentist => (
                <li key={dentist.dentist_id}>
                  <Link to={`/dentists/${dentist.dentist_id}`} className="cd-list-row">
                    <span className="cd-list-row-title">{dentist.dentist_name}</span>
                    <span className="cd-list-row-arrow" aria-hidden="true">&rarr;</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      <Link to="/dentists/create" className="cd-fab" aria-label="Add dentist" title="Add dentist">+</Link>
    </div>
  )
}
