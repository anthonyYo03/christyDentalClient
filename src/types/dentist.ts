// Who the dentist belongs to. Must match the owners in the server's dentist model.
export type DentistOwner = 'Christy' | 'Patrick'

export interface DentistData {
    dentist_name: string,
    owner: DentistOwner | ''    // empty until one is chosen
}

// owner is null on dentists created before it existed
export interface Dentist extends Omit<DentistData, 'owner'> {
    owner: DentistOwner | null,
    dentist_id: number,
    createdAt: string,
    updatedAt: string
}

export interface DentistFormProps {
    dentist: DentistData,
    setDentist: (dentist: DentistData) => void,
    onSubmit: (dentist: DentistData) => void,
    saving: boolean,
    submitLabel: string,
    savingLabel: string,
    cancelTo?: string,      // the Cancel link's destination on a full page
    onCancel?: () => void   // what Cancel does when the form is inside a popup
}
