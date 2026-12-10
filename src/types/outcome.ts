export interface OutcomeData {
    title: string,
    price: string,
    issued_date: string   // YYYY-MM-DD
}

export interface Outcome extends OutcomeData {
    outcome_id: number,
    createdAt: string,
    updatedAt: string
}

export interface OutcomeFormProps {
    outcome: OutcomeData,
    setOutcome: (outcome: OutcomeData) => void,
    onSubmit: (outcome: OutcomeData) => void,
    saving: boolean,
    submitLabel: string,
    savingLabel: string,
    cancelTo: string
}
