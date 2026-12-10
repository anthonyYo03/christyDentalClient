import { Dentist } from './dentist'

// One line of a saved receipt. Each line is an income, added from the Income pages.
// The name and price are copies from the day it was added.
// work_id is null if the work was later deleted from the catalog.
// patient_name and issued_date are null only on lines saved before they existed.
export interface ReceiptLine {
    receipt_work_id: number,
    receipt_id: number,
    work_id: number | null,
    work_name: string,
    unit_price: string,
    quantity: number,
    line_total: string,
    patient_name: string | null,
    issued_date: string | null,
    createdAt: string
}

// What the "get all" route returns
export interface ReceiptSummary {
    receipt_id: number,
    receipt_number: number,
    dentist_id: number,
    dentist_name: string,
    receipt_from_date: string | null,   // optional
    receipt_to_date: string | null,     // optional
    receipt_total_amount: string,
    createdAt: string,
    updatedAt: string
}

// What the "get one" route returns. The lines come oldest first.
export interface Receipt extends ReceiptSummary {
    ReceiptWorks: ReceiptLine[]
}

export interface ReceiptFormData {
    dentist_id: string,
    receipt_from_date: string,   // empty when not filled
    receipt_to_date: string      // empty when not filled
}

// What is sent to the server when creating or editing a receipt
export interface ReceiptData {
    dentist_id: number,
    receipt_from_date: string | null,
    receipt_to_date: string | null
}

export interface ReceiptFormProps {
    receipt: ReceiptFormData,
    setReceipt: (receipt: ReceiptFormData) => void,
    dentists: Dentist[],
    onDentistCreated: (dentist: Dentist) => void,
    onSubmit: (receipt: ReceiptData) => void,
    saving: boolean,
    submitLabel: string,
    savingLabel: string,
    cancelTo: string
}
