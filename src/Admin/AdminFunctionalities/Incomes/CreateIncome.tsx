import { useEffect, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../../../assets/christy-dental-logo.webp'
import { Dentist } from '../../../types/dentist'
import { IncomeData, IncomeFormData } from '../../../types/income'
import { ReceiptSummary } from '../../../types/receipt'
import { Work } from '../../../types/work'
import IncomeForm, { today } from './IncomeForm'
import './incomes.css'

export default function CreateIncome() {
  const navigate = useNavigate()
  const [income, setIncome] = useState<IncomeFormData>({
    patient_name: '',
    dentist_id: '',
    receipt_id: '',
    receipt_from_date: '',
    receipt_to_date: '',
    work_id: '',
    quantity: '1',
    unit_price: '',
    issued_date: today(),
  })
  const [dentists, setDentists] = useState<Dentist[]>([])
  const [receipts, setReceipts] = useState<ReceiptSummary[]>([])
  const [works, setWorks] = useState<Work[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    const fetchOptions = async () => {
      try {
        const [dentistsResponse, receiptsResponse, worksResponse] = await Promise.all([
          axios.get<Dentist[]>(`${process.env.REACT_APP_BACKEND_URL}/api/dentists/getAllDentists`, { withCredentials: true, signal: controller.signal }),
          axios.get<ReceiptSummary[]>(`${process.env.REACT_APP_BACKEND_URL}/api/receipts/getReceipts`, { withCredentials: true, signal: controller.signal }),
          axios.get<Work[]>(`${process.env.REACT_APP_BACKEND_URL}/api/work/getWorks`, { withCredentials: true, signal: controller.signal }),
        ])
        setDentists(dentistsResponse.data)
        setReceipts(receiptsResponse.data)
        setWorks(worksResponse.data)
        setLoading(false)
      } catch (err: any) {
        if (axios.isCancel(err)) return
        setError(err.response?.data?.message || 'Could not load dentists, receipts and work.')
        setLoading(false)
        console.error(err)
      }
    }

    fetchOptions()
    return () => controller.abort()
  }, [])

  const handleCreate = async (newIncome: IncomeData) => {
    setSaving(true)
    try {
      await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/incomes/createIncome`, newIncome, { withCredentials: true })
      toast.success('Income created!')
      navigate('/incomes', { replace: true })
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not create the income.')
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
          <Link to="/incomes" className="cd-back-link">&larr; Income</Link>

          <div className="mb-4">
            <h1 className="cd-page-title">New Income</h1>
            <p className="cd-eyebrow mb-0">It is added to the receipt you choose</p>
          </div>

          {loading && (
            <div className="cd-spinner spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          )}

          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          {!loading && !error && works.length === 0 && (
            <p className="cd-empty-state">You need to add work first. <Link to="/work/create">Add work</Link></p>
          )}

          {!loading && !error && works.length > 0 && (
            <IncomeForm
              income={income}
              setIncome={setIncome}
              dentists={dentists}
              onDentistCreated={dentist => setDentists(current => [...current, dentist])}
              receipts={receipts}
              works={works}
              onSubmit={handleCreate}
              saving={saving}
              submitLabel="Create Income"
              savingLabel="Creating..."
              cancelTo="/incomes"
            />
          )}
        </div>
      </main>
    </div>
  )
}
