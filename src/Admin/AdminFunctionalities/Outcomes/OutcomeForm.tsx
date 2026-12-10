import React from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { OutcomeFormProps } from '../../../types/outcome'

// Up to 8 digits and 2 decimals, the most the database column can hold
const validAmount = /^(\d{1,8}(\.\d{0,2})?|\.\d{1,2})$/

// Today's date as YYYY-MM-DD in the user's own timezone
export const today = () => {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

// The fields shared by CreateOutcome and EditOutcome
export default function OutcomeForm({ outcome, setOutcome, onSubmit, saving, submitLabel, savingLabel, cancelTo }: OutcomeFormProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const trimmedOutcome = {
      ...outcome,
      title: outcome.title.trim(),
      price: outcome.price.trim(),
    }

    if (!trimmedOutcome.title || !trimmedOutcome.price || !trimmedOutcome.issued_date) {
      toast.error('Please fill in all fields')
      return
    }

    if (!validAmount.test(trimmedOutcome.price)) {
      toast.error('Price must be a number with up to 2 decimals, e.g. 12.50')
      return
    }

    onSubmit(trimmedOutcome)
  }

  return (
    <form onSubmit={handleSubmit} className="cd-panel">
      <div className="mb-3">
        <label htmlFor="title" className="form-label">Title</label>
        <input
          type="text"
          id="title"
          className="form-control"
          maxLength={255}
          autoComplete="off"
          value={outcome.title}
          onChange={e => setOutcome({ ...outcome, title: e.target.value })}
          placeholder="Enter the outcome's title"
        />
      </div>

      <div className="mb-3">
        <label htmlFor="price" className="form-label">Price</label>
        <div className="input-group">
          <span className="input-group-text">$</span>
          <input
            type="text"
            inputMode="decimal"
            id="price"
            className="form-control"
            autoComplete="off"
            value={outcome.price}
            onChange={e => setOutcome({ ...outcome, price: e.target.value })}
            placeholder="e.g. 18.00"
          />
        </div>
      </div>

      <div className="mb-4">
        <label htmlFor="issued_date" className="form-label">Issued Date</label>
        <input
          type="date"
          id="issued_date"
          className="form-control"
          value={outcome.issued_date}
          onChange={e => setOutcome({ ...outcome, issued_date: e.target.value })}
        />
      </div>

      <div className="d-flex gap-3 pt-2">
        <Link to={cancelTo} className="btn btn-outline-secondary">
          Cancel
        </Link>
        <button type="submit" className="btn btn-primary flex-grow-1" disabled={saving}>
          {saving ? savingLabel : submitLabel}
        </button>
      </div>
    </form>
  )
}
