import  { useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import { WorkData } from '../../../types/work'
import WorkForm from './WorkForm'
import './works.css'

export default function CreateWork() {
  const navigate = useNavigate()
  const [work, setWork] = useState<WorkData>({
    work_name: '',
    unit_price: '',
  })
  const [saving, setSaving] = useState(false)

  const handleCreate = async (newWork: WorkData) => {
    setSaving(true)
    try {
      await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/work/createWork`, newWork, { withCredentials: true })
      toast.success('Work created!')
      navigate('/work', { replace: true })
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not create the work.')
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
          <Link to="/work" className="cd-back-link">&larr; Work</Link>

          <div className="mb-4">
            <h1 className="cd-page-title">New Work</h1>
            <p className="cd-eyebrow mb-0">All fields are required</p>
          </div>

          <WorkForm
            work={work}
            setWork={setWork}
            onSubmit={handleCreate}
            saving={saving}
            submitLabel="Create Work"
            savingLabel="Creating..."
            cancelTo="/work"
          />
        </div>
      </main>
    </div>
  )
}
