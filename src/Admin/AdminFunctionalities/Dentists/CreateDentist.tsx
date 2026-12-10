import { useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import { DentistData } from '../../../types/dentist'
import DentistForm from './DentistForm'
import './dentist.css'

export default function CreateDentist() {
  const navigate = useNavigate()
  const [dentist, setDentist] = useState<DentistData>({
    dentist_name: '',
    owner: '',
  })
  const [saving, setSaving] = useState(false)

  const handleCreate = async (newDentist: DentistData) => {
    setSaving(true)
    try {
      await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/dentists/createDentist`, newDentist, { withCredentials: true })
      toast.success('Dentist created!')
      navigate('/dentists', { replace: true })
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not create the dentist.')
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
          <Link to="/dentists" className="cd-back-link">&larr; Dentists</Link>

          <div className="mb-4">
            <h1 className="cd-page-title">New Dentist</h1>
            <p className="cd-eyebrow mb-0">All fields are required</p>
          </div>

          <DentistForm
            dentist={dentist}
            setDentist={setDentist}
            onSubmit={handleCreate}
            saving={saving}
            submitLabel="Create Dentist"
            savingLabel="Creating..."
            cancelTo="/dentists"
          />
        </div>
      </main>
    </div>
  )
}
