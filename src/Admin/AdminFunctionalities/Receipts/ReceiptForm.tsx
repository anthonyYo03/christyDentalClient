import React, { useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import CreateDentistPopup from '../../../components/CreateDentistPopup'
import SearchSelect from '../../../components/SearchSelect'
import { Dentist } from '../../../types/dentist'
import { ReceiptFormProps } from '../../../types/receipt'
import DentistForm from '../Dentists/DentistForm'

// The fields shared by CreateReceipt and EditReceipt.
// The receipt's lines are added from the Income pages.
export default function ReceiptForm({ receipt, setReceipt, dentists, onDentistCreated, onSubmit, saving, submitLabel, savingLabel, cancelTo }: ReceiptFormProps) {
  const [creatingDentist, setCreatingDentist] = useState(false)

  const handleDentistCreated = (dentist: Dentist) => {
    onDentistCreated(dentist)
    setReceipt({ ...receipt, dentist_id: String(dentist.dentist_id) })
    setCreatingDentist(false)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!receipt.dentist_id) {
      toast.error('Please select a dentist')
      return
    }

    // From and To are optional, but To can't come before From
    if (receipt.receipt_from_date && receipt.receipt_to_date && receipt.receipt_from_date > receipt.receipt_to_date) {
      toast.error('From must be before To')
      return
    }

    // The server compares ids strictly, so they must be sent as numbers
    onSubmit({
      dentist_id: Number(receipt.dentist_id),
      receipt_from_date: receipt.receipt_from_date || null,
      receipt_to_date: receipt.receipt_to_date || null,
    })
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="cd-panel">
        <div className="mb-3">
          <div className="cd-label-row">
            <label htmlFor="dentist_id" className="form-label">Dentist</label>
            <button type="button" className="cd-text-link" onClick={() => setCreatingDentist(true)}>
              + Create Dentist
            </button>
          </div>
          <SearchSelect
            id="dentist_id"
            value={receipt.dentist_id}
            options={dentists.map(dentist => ({ value: String(dentist.dentist_id), label: dentist.dentist_name }))}
            onChange={dentist_id => setReceipt({ ...receipt, dentist_id })}
            placeholder="Start typing the dentist's name"
            noMatchText="No dentists found"
          />
        </div>

        <div className="row g-3 mb-4">
          <div className="col-sm-6">
            <label htmlFor="receipt_from_date" className="form-label">From (optional)</label>
            <input
              type="date"
              id="receipt_from_date"
              className="form-control"
              value={receipt.receipt_from_date}
              onChange={e => setReceipt({ ...receipt, receipt_from_date: e.target.value })}
            />
          </div>
          <div className="col-sm-6">
            <label htmlFor="receipt_to_date" className="form-label">To (optional)</label>
            <input
              type="date"
              id="receipt_to_date"
              className="form-control"
              value={receipt.receipt_to_date}
              onChange={e => setReceipt({ ...receipt, receipt_to_date: e.target.value })}
            />
          </div>
        </div>

        <div className="d-flex gap-3 pt-2 receipt-form-actions">
          <Link to={cancelTo} className="btn btn-outline-secondary">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary flex-grow-1" disabled={saving}>
            {saving ? savingLabel : submitLabel}
          </button>
        </div>
      </form>

      {creatingDentist && (
        <CreateDentistPopup
          FormComponent={DentistForm}
          onCreated={handleDentistCreated}
          onClose={() => setCreatingDentist(false)}
        />
      )}
    </>
  )
}
