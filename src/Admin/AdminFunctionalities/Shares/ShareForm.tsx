import React from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { ShareFormProps } from '../../../types/share'

// 0 to 100, with up to 2 decimals
const validPercent = /^\d{1,3}(\.\d{1,2})?$/
const isValidPercent = (value: string) => validPercent.test(value) && Number(value) <= 100

// e.g. 80 -> 20, shown next to the % that is typed in
export const otherPercent = (value: string) =>
  isValidPercent(value.trim()) ? String(Math.round((100 - Number(value.trim())) * 100) / 100) : '-'

// e.g. 2027-02 -> February 2027
export const monthName = (month: string) => {
  const [year, monthNumber] = month.split('-').map(Number)
  return new Date(year, monthNumber - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

// The fields of CreateShare
export default function ShareForm({ share, setShare, thisMonth, onSubmit, saving, submitLabel, savingLabel, cancelTo }: ShareFormProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const trimmedShare = {
      start_month: share.start_month,
      christy_dentists_christy_percent: share.christy_dentists_christy_percent.trim(),
      patrick_dentists_patrick_percent: share.patrick_dentists_patrick_percent.trim(),
    }

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(trimmedShare.start_month)) {
      toast.error('Please choose the start month')
      return
    }

    if (trimmedShare.start_month < thisMonth) {
      toast.error('The start month cannot be in the past')
      return
    }

    if (!isValidPercent(trimmedShare.christy_dentists_christy_percent) || !isValidPercent(trimmedShare.patrick_dentists_patrick_percent)) {
      toast.error('Each % must be a number from 0 to 100')
      return
    }

    onSubmit(trimmedShare)
  }

  return (
    <form onSubmit={handleSubmit} className="cd-panel">
      <div className="mb-4">
        <label htmlFor="start_month" className="form-label">Starts from</label>
        <input
          type="month"
          id="start_month"
          className="form-control"
          min={thisMonth}
          value={share.start_month}
          onChange={e => setShare({ ...share, start_month: e.target.value })}
        />
        {/^\d{4}-\d{2}$/.test(share.start_month) && (
          <p className="cd-eyebrow mt-2 mb-0">Months before {monthName(share.start_month)} keep their split.</p>
        )}
      </div>

      <h2 className="cd-section-title">Christy's dentists</h2>
      <div className="row g-3 mb-4 align-items-end">
        <div className="col-7">
          <label htmlFor="christy_dentists_christy_percent" className="form-label">Christy takes</label>
          <div className="input-group">
            <input
              type="text"
              inputMode="decimal"
              id="christy_dentists_christy_percent"
              className="form-control"
              autoComplete="off"
              value={share.christy_dentists_christy_percent}
              onChange={e => setShare({ ...share, christy_dentists_christy_percent: e.target.value })}
              placeholder="e.g. 80"
            />
            <span className="input-group-text">%</span>
          </div>
        </div>
        <div className="col-5">
          <span className="share-other">Patrick takes <strong>{otherPercent(share.christy_dentists_christy_percent)}%</strong></span>
        </div>
      </div>

      <h2 className="cd-section-title">Patrick's dentists</h2>
      <div className="row g-3 mb-4 align-items-end">
        <div className="col-7">
          <label htmlFor="patrick_dentists_patrick_percent" className="form-label">Patrick takes</label>
          <div className="input-group">
            <input
              type="text"
              inputMode="decimal"
              id="patrick_dentists_patrick_percent"
              className="form-control"
              autoComplete="off"
              value={share.patrick_dentists_patrick_percent}
              onChange={e => setShare({ ...share, patrick_dentists_patrick_percent: e.target.value })}
              placeholder="e.g. 100"
            />
            <span className="input-group-text">%</span>
          </div>
        </div>
        <div className="col-5">
          <span className="share-other">Christy takes <strong>{otherPercent(share.patrick_dentists_patrick_percent)}%</strong></span>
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
