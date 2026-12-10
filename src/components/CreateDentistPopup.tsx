import React, { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Dentist, DentistData, DentistFormProps } from '../types/dentist'

interface CreateDentistPopupProps {
  FormComponent: React.ComponentType<DentistFormProps>,
  onCreated: (dentist: Dentist) => void,
  onClose: () => void
}

// Creates a dentist on top of the current page, so whatever is being typed there is kept
export default function CreateDentistPopup({ FormComponent, onCreated, onClose }: CreateDentistPopupProps) {
  const [dentist, setDentist] = useState<DentistData>({
    dentist_name: '',
    owner: '',
  })
  const [saving, setSaving] = useState(false)
  const popupRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    popupRef.current?.querySelector('input')?.focus()

    // The page behind must not scroll while the popup is open
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [saving, onClose])

  const handleCreate = async (newDentist: DentistData) => {
    setSaving(true)
    try {
      const response = await axios.post<Dentist>(`${process.env.REACT_APP_BACKEND_URL}/api/dentists/createDentist`, newDentist, { withCredentials: true })
      toast.success('Dentist created!')
      onCreated(response.data)
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not create the dentist.')
      console.error(err)
      setSaving(false)
    }
  }

  return (
    <div className="cd-popup-backdrop">
      <div className="cd-popup" role="dialog" aria-modal="true" aria-labelledby="create_dentist_title" ref={popupRef}>
        <div className="mb-4">
          <h2 className="cd-page-title" id="create_dentist_title">New Dentist</h2>
          <p className="cd-eyebrow mb-0">All fields are required</p>
        </div>

        <FormComponent
          dentist={dentist}
          setDentist={setDentist}
          onSubmit={handleCreate}
          saving={saving}
          submitLabel="Create Dentist"
          savingLabel="Creating..."
          onCancel={onClose}
        />
      </div>
    </div>
  )
}
