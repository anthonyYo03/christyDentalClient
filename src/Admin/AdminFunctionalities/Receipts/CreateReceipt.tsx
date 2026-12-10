import { useEffect, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import { Dentist } from '../../../types/dentist'
import { ReceiptData, ReceiptFormData } from '../../../types/receipt'
import ReceiptForm from './ReceiptForm'
import './Receipts.css'

export default function CreateReceipt() {
  const navigate = useNavigate()
  const [receipt, setReceipt] = useState<ReceiptFormData>({
    dentist_id: '',
    receipt_from_date: '',
    receipt_to_date: '',
  })
  const [dentists, setDentists] = useState<Dentist[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    const fetchOptions = async () => {
      try {
        const dentistsResponse = await axios.get<Dentist[]>(`${process.env.REACT_APP_BACKEND_URL}/api/dentists/getAllDentists`, { withCredentials: true, signal: controller.signal })
        setDentists(dentistsResponse.data)
        setLoading(false)
      } catch (err: any) {
        if (axios.isCancel(err)) return
        setError(err.response?.data?.message || 'Could not load dentists.')
        setLoading(false)
        console.error(err)
      }
    }

    fetchOptions()
    return () => controller.abort()
  }, [])

  const handleCreate = async (newReceipt: ReceiptData) => {
    setSaving(true)
    try {
      await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/receipts/createReceipt`, newReceipt, { withCredentials: true })
      toast.success('Receipt created!')
      navigate('/receipts', { replace: true })
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not create the receipt.')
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
        <div className="receipt-page">
          <Link to="/receipts" className="cd-back-link">&larr; Receipts</Link>

          <div className="mb-4">
            <h1 className="cd-page-title">New Receipt</h1>
            <p className="cd-eyebrow mb-0">Choose a dentist. Its lines are added from Income.</p>
          </div>

          {loading && (
            <div className="cd-spinner spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          )}

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {!loading && !error && dentists.length === 0 && (
            <p className="cd-empty-state">You need a dentist first. <Link to="/dentists/create">Add a dentist</Link></p>
          )}

          {!loading && !error && dentists.length > 0 && (
            <ReceiptForm
              receipt={receipt}
              setReceipt={setReceipt}
              dentists={dentists}
              onDentistCreated={dentist => setDentists(current => [...current, dentist])}
              onSubmit={handleCreate}
              saving={saving}
              submitLabel="Create Receipt"
              savingLabel="Creating..."
              cancelTo="/receipts"
            />
          )}
        </div>
      </main>
    </div>
  )
}
