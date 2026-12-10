import React from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { WorkFormProps } from '../../../types/work'

// Up to 8 digits and 2 decimals, the most the database column can hold
const validAmount = /^(\d{1,8}(\.\d{0,2})?|\.\d{1,2})$/

// The fields shared by CreateWork and EditWork
export default function WorkForm({ work, setWork, onSubmit, saving, submitLabel, savingLabel, cancelTo }: WorkFormProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const trimmedWork = {
      ...work,
      work_name: work.work_name.trim(),
      unit_price: work.unit_price.trim(),
    }

    if (!trimmedWork.work_name || !trimmedWork.unit_price) {
      toast.error('Please fill in all fields')
      return
    }

    if (!validAmount.test(trimmedWork.unit_price)) {
      toast.error('Unit price must be a number with up to 2 decimals, e.g. 12.50')
      return
    }

    onSubmit(trimmedWork)
  }

  return (
    <form onSubmit={handleSubmit} className="cd-panel">
      <div className="mb-3">
        <label htmlFor="work_name" className="form-label">Name</label>
        <input
          type="text"
          id="work_name"
          className="form-control"
          maxLength={255}
          autoComplete="off"
          value={work.work_name}
          onChange={e => setWork({ ...work, work_name: e.target.value })}
          placeholder="Enter the work's name"
        />
      </div>

      <div className="mb-4">
        <label htmlFor="unit_price" className="form-label">Unit Price</label>
        <div className="input-group">
          <span className="input-group-text">$</span>
          <input
            type="text"
            inputMode="decimal"
            id="unit_price"
            className="form-control"
            autoComplete="off"
            value={work.unit_price}
            onChange={e => setWork({ ...work, unit_price: e.target.value })}
            placeholder="What the dentist pays, e.g. 18.00"
          />
        </div>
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
