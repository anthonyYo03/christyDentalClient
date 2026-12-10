export interface WorkData {
    work_name: string,
    unit_price: string
}

// unit_price can be null on older works that were created before it existed
export interface Work extends Omit<WorkData, 'unit_price'> {
    work_id: number,
    unit_price: string | null,
    createdAt: string,
    updatedAt: string
}

export interface WorkFormProps {
    work: WorkData,
    setWork: (work: WorkData) => void,
    onSubmit: (work: WorkData) => void,
    saving: boolean,
    submitLabel: string,
    savingLabel: string,
    cancelTo: string
}
