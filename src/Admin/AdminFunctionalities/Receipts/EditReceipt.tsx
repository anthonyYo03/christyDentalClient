import { useEffect, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Link, useNavigate, useParams } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import { Dentist } from '../../../types/dentist'
import { Receipt, ReceiptData, ReceiptFormData } from '../../../types/receipt'
import ReceiptForm from './ReceiptForm'
import './Receipts.css'

export default function EditReceipt() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [receipt, setReceipt] = useState<ReceiptFormData | null>(null)
  const [dentists, setDentists] = useState<Dentist[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    const fetchReceipt = async () => {
      try {
        const [receiptResponse, dentistsResponse] = await Promise.all([
          axios.get<Receipt>(`${process.env.REACT_APP_BACKEND_URL}/api/receipts/getReceipt/${id}`, { withCredentials: true, signal: controller.signal }),
          axios.get<Dentist[]>(`${process.env.REACT_APP_BACKEND_URL}/api/dentists/getAllDentists`, { withCredentials: true, signal: controller.signal }),
        ])
        const loaded = receiptResponse.data
        setDentists(dentistsResponse.data)
        setReceipt({
          dentist_id: String(loaded.dentist_id),
          receipt_from_date: loaded.receipt_from_date ?? '',
          receipt_to_date: loaded.receipt_to_date ?? '',
        })
        setLoading(false)
      } catch (err: any) {
        if (axios.isCancel(err)) return
        setError(err.response?.data?.message || 'Could not load this receipt.')
        setLoading(false)
        console.error(err)
      }
    }

    fetchReceipt()
    return () => controller.abort()
  }, [id])

  const handleUpdate = async (updatedReceipt: ReceiptData) => {
    setSaving(true)
    try {
      await axios.put(`${process.env.REACT_APP_BACKEND_URL}/api/receipts/updateReceipt/${id}`, updatedReceipt, { withCredentials: true })
      toast.success('Receipt updated!')
      navigate(`/receipts/${id}`, { replace: true })
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not update the receipt.')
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
          <Link to={`/receipts/${id}`} className="cd-back-link">&larr; Receipt details</Link>

          <div className="mb-4">
            <h1 className="cd-page-title">Edit Receipt</h1>
            <p className="cd-eyebrow mb-0">Change the dentist or dates. Lines are changed from Income.</p>
          </div>

          {loading && (
            <div className="cd-spinner spinner-border" role="status">
              <span className="visually-hidden">Loading receipt...</span>
            </div>
          )}

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {receipt && (
            <ReceiptForm
              receipt={receipt}
              setReceipt={setReceipt}
              dentists={dentists}
              onDentistCreated={dentist => setDentists(current => [...current, dentist])}
              onSubmit={handleUpdate}
              saving={saving}
              submitLabel="Save Changes"
              savingLabel="Saving..."
              cancelTo={`/receipts/${id}`}
            />
          )}
        </div>
      </main>
    </div>
  )
}
