import React, { useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import CreateDentistPopup from '../../../components/CreateDentistPopup'
import SearchSelect from '../../../components/SearchSelect'
import { Dentist } from '../../../types/dentist'
import { IncomeFormProps } from '../../../types/income'
import { ReceiptSummary } from '../../../types/receipt'
import DentistForm from '../Dentists/DentistForm'

// Up to 8 digits and 2 decimals, the most the database column can hold
const validAmount = /^(\d{1,8}(\.\d{0,2})?|\.\d{1,2})$/
const validQuantity = /^[1-9]\d{0,5}$/

// Today's date as YYYY-MM-DD in the user's own timezone
export const today = () => {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

// The date comes as YYYY-MM-DD. Built from its parts so the timezone can never shift it by a day.
const formatDate = (date: string) => {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// e.g. Receipt #1003 · 1 Dec 2026 - 31 Dec 2026 · $250.00
const describeReceipt = (receipt: ReceiptSummary) => {
  const from = receipt.receipt_from_date ? formatDate(receipt.receipt_from_date) : ''
  const to = receipt.receipt_to_date ? formatDate(receipt.receipt_to_date) : ''
  const dates = from && to ? `${from} - ${to}` : from || to || 'No dates'
  return `Receipt #${receipt.receipt_number} · ${dates} · $${receipt.receipt_total_amount}`
}

// This dentist's receipts, newest first
export const dentistReceipts = (receipts: ReceiptSummary[], dentistId: string) =>
  receipts
    .filter(receipt => String(receipt.dentist_id) === dentistId)
    .sort((a, b) => b.receipt_number - a.receipt_number)

// The fields shared by CreateIncome and EditIncome
export default function IncomeForm({ income, setIncome, dentists, onDentistCreated, receipts, works, savedWorkName, onSubmit, saving, submitLabel, savingLabel, cancelTo }: IncomeFormProps) {
  const [creatingDentist, setCreatingDentist] = useState(false)

  const receiptOptions = dentistReceipts(receipts, income.dentist_id)

  // A new dentist starts on their newest receipt, or a new one when they have none
  const changeDentist = (dentist_id: string) => {
    const newest = dentistReceipts(receipts, dentist_id)[0]
    setIncome({ ...income, dentist_id, receipt_id: newest ? String(newest.receipt_id) : 'new' })
  }

  const handleDentistCreated = (dentist: Dentist) => {
    onDentistCreated(dentist)
    setIncome({ ...income, dentist_id: String(dentist.dentist_id), receipt_id: 'new' })
    setCreatingDentist(false)
  }

  // Choosing a work fills in its current price. It can still be changed.
  const changeWork = (work_id: string) => {
    const work = works.find(item => String(item.work_id) === work_id)
    setIncome({ ...income, work_id, unit_price: work?.unit_price ?? income.unit_price })
  }

  // Worked out in cents so decimals do not drift
  const amountCents = validAmount.test(income.unit_price.trim()) && validQuantity.test(income.quantity.trim())
    ? Math.round(Number(income.unit_price.trim()) * 100) * Number(income.quantity.trim())
    : 0

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const patient_name = income.patient_name.trim()
    const quantity = income.quantity.trim()
    const unit_price = income.unit_price.trim()

    if (!patient_name || !income.dentist_id || !income.receipt_id || !quantity || !unit_price || !income.issued_date) {
      toast.error('Please fill in all fields')
      return
    }

    if (!income.work_id && savedWorkName === undefined) {
      toast.error('Please choose the type of work')
      return
    }

    if (!validQuantity.test(quantity)) {
      toast.error('Units must be a whole number, 1 or more')
      return
    }

    if (!validAmount.test(unit_price)) {
      toast.error('Unit cost must be a number with up to 2 decimals, e.g. 12.50')
      return
    }

    const isNewReceipt = income.receipt_id === 'new'
    if (isNewReceipt && income.receipt_from_date && income.receipt_to_date && income.receipt_from_date > income.receipt_to_date) {
      toast.error('From must be before To')
      return
    }

    // The server compares ids strictly, so they must be sent as numbers
    onSubmit({
      patient_name,
      dentist_id: Number(income.dentist_id),
      receipt_id: isNewReceipt ? 'new' : Number(income.receipt_id),
      receipt_from_date: isNewReceipt ? income.receipt_from_date || null : null,
      receipt_to_date: isNewReceipt ? income.receipt_to_date || null : null,
      work_id: income.work_id ? Number(income.work_id) : null,
      quantity: Number(quantity),
      unit_price,
      issued_date: income.issued_date,
    })
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="cd-panel">
        <div className="mb-3">
          <label htmlFor="patient_name" className="form-label">Patient Name</label>
          <input
            type="text"
            id="patient_name"
            className="form-control"
            maxLength={255}
            autoComplete="off"
            value={income.patient_name}
            onChange={e => setIncome({ ...income, patient_name: e.target.value })}
            placeholder="Enter the patient's name"
          />
        </div>

        <div className="mb-3">
          <div className="cd-label-row">
            <label htmlFor="dentist_id" className="form-label">Dentist</label>
            <button type="button" className="cd-text-link" onClick={() => setCreatingDentist(true)}>
              + Create Dentist
            </button>
          </div>
          <SearchSelect
            id="dentist_id"
            value={income.dentist_id}
            options={dentists.map(dentist => ({ value: String(dentist.dentist_id), label: dentist.dentist_name }))}
            onChange={changeDentist}
            placeholder="Start typing the dentist's name"
            noMatchText="No dentists found"
          />
        </div>

        {income.dentist_id && (
          <div className="mb-3">
            <label htmlFor="receipt_id" className="form-label">Receipt</label>
            <select
              id="receipt_id"
              className="form-select"
              value={income.receipt_id}
              onChange={e => setIncome({ ...income, receipt_id: e.target.value })}
            >
              {receiptOptions.map(receipt => (
                <option key={receipt.receipt_id} value={String(receipt.receipt_id)}>{describeReceipt(receipt)}</option>
              ))}
              <option value="new">+ New receipt</option>
            </select>
          </div>
        )}

        {income.dentist_id && income.receipt_id === 'new' && (
          <div className="row g-3 mb-3">
            <div className="col-sm-6">
              <label htmlFor="receipt_from_date" className="form-label">New receipt from (optional)</label>
              <input
                type="date"
                id="receipt_from_date"
                className="form-control"
                value={income.receipt_from_date}
                onChange={e => setIncome({ ...income, receipt_from_date: e.target.value })}
              />
            </div>
            <div className="col-sm-6">
              <label htmlFor="receipt_to_date" className="form-label">New receipt to (optional)</label>
              <input
                type="date"
                id="receipt_to_date"
                className="form-control"
                value={income.receipt_to_date}
                onChange={e => setIncome({ ...income, receipt_to_date: e.target.value })}
              />
            </div>
          </div>
        )}

        <div className="mb-3">
          <label htmlFor="work_id" className="form-label">Type of Work</label>
          <SearchSelect
            id="work_id"
            value={income.work_id}
            options={works.map(work => ({
              value: String(work.work_id),
              label: work.unit_price === null ? `${work.work_name} (no price set)` : `${work.work_name} - $${work.unit_price}`,
              searchText: work.work_name,
              disabled: work.unit_price === null,
            }))}
            onChange={changeWork}
            placeholder={savedWorkName !== undefined ? `${savedWorkName} (deleted work)` : "Start typing the work's name"}
            noMatchText="No work found"
          />
        </div>

        <div className="row g-3 mb-3">
          <div className="col-4">
            <label htmlFor="quantity" className="form-label">Units</label>
            <input
              type="text"
              inputMode="numeric"
              id="quantity"
              className="form-control"
              autoComplete="off"
              value={income.quantity}
              onChange={e => setIncome({ ...income, quantity: e.target.value })}
            />
          </div>
          <div className="col-8">
            <label htmlFor="unit_price" className="form-label">Unit Cost</label>
            <div className="input-group">
              <span className="input-group-text">$</span>
              <input
                type="text"
                inputMode="decimal"
                id="unit_price"
                className="form-control"
                autoComplete="off"
                value={income.unit_price}
                onChange={e => setIncome({ ...income, unit_price: e.target.value })}
                placeholder="e.g. 30.00"
              />
            </div>
          </div>
        </div>

        <div className="mb-3">
          <label htmlFor="issued_date" className="form-label">Issued Date</label>
          <input
            type="date"
            id="issued_date"
            className="form-control"
            value={income.issued_date}
            onChange={e => setIncome({ ...income, issued_date: e.target.value })}
          />
        </div>

        <div className="income-form-total mb-4">
          Amount <strong>${(amountCents / 100).toFixed(2)}</strong>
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
