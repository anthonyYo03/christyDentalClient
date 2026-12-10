import  { useEffect, useState } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import SearchSelect from '../../../components/SearchSelect'
import { Work } from '../../../types/work'
import './works.css'

export default function GetAllWorks() {
  const navigate = useNavigate()
  const [works, setWorks] = useState<Work[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    const fetchWorks = async () => {
      try {
        const response = await axios.get<Work[]>(`${process.env.REACT_APP_BACKEND_URL}/api/work/getWorks`, { withCredentials: true, signal: controller.signal })
        setWorks(response.data)
        setLoading(false)
      } catch (err: any) {
        if (axios.isCancel(err)) return
        setError(err.response?.data?.message || 'Could not load work.')
        setLoading(false)
        console.error(err)
      }
    }

    fetchWorks()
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
        <div className="work-page">
          <Link to="/adminDashboard" className="cd-back-link">&larr; Dashboard</Link>

          <div className="mb-4">
            <h1 className="cd-page-title">Work</h1>
            <p className="cd-eyebrow mb-0">Select a work to see its details</p>
          </div>

          {loading && (
            <div className="cd-spinner spinner-border" role="status">
              <span className="visually-hidden">Loading work...</span>
            </div>
          )}

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {!loading && !error && works.length === 0 && (
            <p className="cd-empty-state">No work yet. Press + to add your first one.</p>
          )}

          {works.length > 0 && (
            <div className="mb-3">
              <label htmlFor="work_search" className="form-label">Search work</label>
              <SearchSelect
                id="work_search"
                value=""
                options={works.map(work => ({ value: String(work.work_id), label: work.work_name }))}
                onChange={workId => navigate(`/work/${workId}`)}
                placeholder="Search by work name"
                noMatchText="No work found"
              />
            </div>
          )}

          {works.length > 0 && (
            <ul className="cd-list">
              {works.map(work => (
                <li key={work.work_id}>
                  <Link to={`/work/${work.work_id}`} className="cd-list-row">
                    <span className="cd-list-row-title">{work.work_name}</span>
                    <span className="cd-list-row-arrow" aria-hidden="true">&rarr;</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      <Link to="/work/create" className="cd-fab" aria-label="Add work" title="Add work">+</Link>
    </div>
  )
}
