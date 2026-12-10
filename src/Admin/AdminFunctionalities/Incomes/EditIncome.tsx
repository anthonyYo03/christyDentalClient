import { useEffect, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Link, useNavigate, useParams } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import { Dentist } from '../../../types/dentist'
import { Income, IncomeData, IncomeFormData } from '../../../types/income'
import { ReceiptSummary } from '../../../types/receipt'
import { Work } from '../../../types/work'
import IncomeForm from './IncomeForm'
import './incomes.css'

export default function EditIncome() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [income, setIncome] = useState<IncomeFormData | null>(null)
  const [savedWorkName, setSavedWorkName] = useState<string | undefined>(undefined)
  const [dentists, setDentists] = useState<Dentist[]>([])
  const [receipts, setReceipts] = useState<ReceiptSummary[]>([])
  const [works, setWorks] = useState<Work[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    const fetchIncome = async () => {
      try {
        const [incomeResponse, dentistsResponse, receiptsResponse, worksResponse] = await Promise.all([
          axios.get<Income>(`${process.env.REACT_APP_BACKEND_URL}/api/incomes/getOneIncome/${id}`, { withCredentials: true, signal: controller.signal }),
          axios.get<Dentist[]>(`${process.env.REACT_APP_BACKEND_URL}/api/dentists/getAllDentists`, { withCredentials: true, signal: controller.signal }),
          axios.get<ReceiptSummary[]>(`${process.env.REACT_APP_BACKEND_URL}/api/receipts/getReceipts`, { withCredentials: true, signal: controller.signal }),
          axios.get<Work[]>(`${process.env.REACT_APP_BACKEND_URL}/api/work/getWorks`, { withCredentials: true, signal: controller.signal }),
        ])
        const loaded = incomeResponse.data
        setDentists(dentistsResponse.data)
        setReceipts(receiptsResponse.data)
        setWorks(worksResponse.data)
        // A work deleted from the catalog keeps its saved name until another work is chosen
        if (loaded.work_id === null) setSavedWorkName(loaded.work_name)
        setIncome({
          patient_name: loaded.patient_name ?? '',
          dentist_id: String(loaded.dentist_id),
          receipt_id: String(loaded.receipt_id),
          receipt_from_date: '',
          receipt_to_date: '',
          work_id: loaded.work_id === null ? '' : String(loaded.work_id),
          quantity: String(loaded.quantity),
          unit_price: loaded.unit_price,
          issued_date: loaded.issued_date ?? '',
        })
        setLoading(false)
      } catch (err: any) {
        if (axios.isCancel(err)) return
        setError(err.response?.data?.message || 'Could not load this income.')
        setLoading(false)
        console.error(err)
      }
    }

    fetchIncome()
    return () => controller.abort()
  }, [id])

  const handleUpdate = async (updatedIncome: IncomeData) => {
    setSaving(true)
    try {
      await axios.put(`${process.env.REACT_APP_BACKEND_URL}/api/incomes/updateIncome/${id}`, updatedIncome, { withCredentials: true })
      toast.success('Income updated!')
      navigate(`/incomes/${id}`, { replace: true })
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not update the income.')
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
        <div className="income-page">
          <Link to={`/incomes/${id}`} className="cd-back-link">&larr; Income details</Link>

          <div className="mb-4">
            <h1 className="cd-page-title">Edit Income</h1>
            <p className="cd-eyebrow mb-0">The receipt is updated too</p>
          </div>

          {loading && (
            <div className="cd-spinner spinner-border" role="status">
              <span className="visually-hidden">Loading income...</span>
            </div>
          )}

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {income && (
            <IncomeForm
              income={income}
              setIncome={setIncome}
              dentists={dentists}
              onDentistCreated={dentist => setDentists(current => [...current, dentist])}
              receipts={receipts}
              works={works}
              savedWorkName={savedWorkName}
              onSubmit={handleUpdate}
              saving={saving}
              submitLabel="Save Changes"
              savingLabel="Saving..."
              cancelTo={`/incomes/${id}`}
            />
          )}
        </div>
      </main>
    </div>
  )
}
