import { useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import { OutcomeData } from '../../../types/outcome'
import OutcomeForm, { today } from './OutcomeForm'
import './outcomes.css'

export default function CreateOutcome() {
  const navigate = useNavigate()
  const [outcome, setOutcome] = useState<OutcomeData>({
    title: '',
    price: '',
    issued_date: today(),
  })
  const [saving, setSaving] = useState(false)

  const handleCreate = async (newOutcome: OutcomeData) => {
    setSaving(true)
    try {
      await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/outcomes/createOutcome`, newOutcome, { withCredentials: true })
      toast.success('Outcome created!')
      navigate('/outcomes', { replace: true })
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not create the outcome.')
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
          <Link to="/outcomes" className="cd-back-link">&larr; Outcomes</Link>

          <div className="mb-4">
            <h1 className="cd-page-title">New Outcome</h1>
            <p className="cd-eyebrow mb-0">All fields are required</p>
          </div>

          <OutcomeForm
            outcome={outcome}
            setOutcome={setOutcome}
            onSubmit={handleCreate}
            saving={saving}
            submitLabel="Create Outcome"
            savingLabel="Creating..."
            cancelTo="/outcomes"
          />
        </div>
      </main>
    </div>
  )
}
