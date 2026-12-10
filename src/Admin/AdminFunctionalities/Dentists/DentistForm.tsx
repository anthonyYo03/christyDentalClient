import React from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { DentistFormProps, DentistOwner } from '../../../types/dentist'

// Must match the owners in the server's dentist model
export const owners: DentistOwner[] = ['Christy', 'Patrick']

// The fields shared by CreateDentist and EditDentist
export default function DentistForm({ dentist, setDentist, onSubmit, saving, submitLabel, savingLabel, cancelTo, onCancel }: DentistFormProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const trimmedDentist = {
      dentist_name: dentist.dentist_name.trim(),
      owner: dentist.owner,
    }

    if (!trimmedDentist.dentist_name) {
      toast.error('Please fill in the name')
      return
    }

    if (!trimmedDentist.owner) {
      toast.error('Please choose who the dentist belongs to')
      return
    }

    onSubmit(trimmedDentist)
  }

  return (
    <form onSubmit={handleSubmit} className="cd-panel">
      <div className="mb-3">
        <label htmlFor="dentist_name" className="form-label">Name</label>
        <input
          type="text"
          id="dentist_name"
          className="form-control"
          maxLength={255}
          autoComplete="off"
          value={dentist.dentist_name}
          onChange={e => setDentist({ ...dentist, dentist_name: e.target.value })}
          placeholder="Enter the dentist's name"
        />
      </div>

      <div className="mb-4">
        <label htmlFor="owner" className="form-label">Belongs to</label>
        <select
          id="owner"
          className="form-select"
          value={dentist.owner}
          onChange={e => setDentist({ ...dentist, owner: e.target.value as DentistOwner })}
        >
          <option value="" disabled>Choose an owner</option>
          {owners.map(owner => (
            <option key={owner} value={owner}>{owner}</option>
          ))}
        </select>
      </div>

      <div className="d-flex gap-3 pt-2">
        {cancelTo !== undefined ? (
          <Link to={cancelTo} className="btn btn-outline-secondary">
            Cancel
          </Link>
        ) : (
          <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary flex-grow-1" disabled={saving}>
          {saving ? savingLabel : submitLabel}
        </button>
      </div>
    </form>
  )
}
