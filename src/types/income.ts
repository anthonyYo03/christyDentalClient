import { Dentist } from './dentist'
import { ReceiptSummary } from './receipt'
import { Work } from './work'

// An income is one line on a dentist's receipt.
// work_id is null if the work was later deleted from the catalog: work_name keeps its saved name.
export interface Income {
    income_id: number,
    patient_name: string,
    receipt_id: number,
    receipt_number: number,
    dentist_id: number,
    dentist_name: string,
    work_id: number | null,
    work_name: string,
    quantity: number,
    unit_price: string,
    line_total: string,
    issued_date: string,   // YYYY-MM-DD
    createdAt: string,
    updatedAt: string
}

// The form while it is being filled in
export interface IncomeFormData {
    patient_name: string,
    dentist_id: string,
    receipt_id: string,          // a receipt's id, or 'new' for a new receipt
    receipt_from_date: string,   // only used for a new receipt, empty when not filled
    receipt_to_date: string,     // only used for a new receipt, empty when not filled
    work_id: string,             // empty on an income whose work was deleted, to keep it
    quantity: string,
    unit_price: string,
    issued_date: string          // YYYY-MM-DD
}

// What is sent to the server when creating or editing an income
export interface IncomeData {
    patient_name: string,
    dentist_id: number,
    receipt_id: number | 'new',
    receipt_from_date: string | null,
    receipt_to_date: string | null,
    work_id: number | null,      // null keeps the income's current work
    quantity: number,
    unit_price: string,
    issued_date: string
}

export interface IncomeFormProps {
    income: IncomeFormData,
    setIncome: (income: IncomeFormData) => void,
    dentists: Dentist[],
    onDentistCreated: (dentist: Dentist) => void,
    receipts: ReceiptSummary[],
    works: Work[],
    savedWorkName?: string,      // set when editing an income whose work was deleted
    onSubmit: (income: IncomeData) => void,
    saving: boolean,
    submitLabel: string,
    savingLabel: string,
    cancelTo: string
}
