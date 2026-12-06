import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { api, getErrorMessage, listData, type Patient } from '../../shared/api'
import { EmptyState, ErrorState, LoadingState, PageHeader } from '../../shared/ui'
import './PatientsPage.css'

type PatientForm = {
  firstName: string
  lastName: string
  dateOfBirth: string
  gender: string
  phone: string
  email: string
  address: string
  emergencyContactName: string
  emergencyContactPhone: string
}

const emptyForm: PatientForm = {
  firstName: '', lastName: '', dateOfBirth: '', gender: '', phone: '', email: '',
  address: '', emergencyContactName: '', emergencyContactPhone: '',
}

const displayDate = (value?: string | null) => value ? new Date(value).toLocaleDateString() : 'Not provided'

export function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [form, setForm] = useState<PatientForm>(emptyForm)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [editing, setEditing] = useState(false)

  const loadPatients = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get('/patients')
      const records = listData<Patient>(response.data)
      setPatients(records)
      setSelectedId((current) => current && records.some((patient) => patient.id === current) ? current : records[0]?.id ?? '')
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Patient records could not be loaded from the API.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadPatients() }, 0)
    return () => window.clearTimeout(timer)
  }, [])

  const selectedPatient = patients.find((patient) => patient.id === selectedId)
  const filteredPatients = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return patients
    return patients.filter((patient) => [patient.fullName, patient.patientNumber, patient.phone, patient.email]
      .some((value) => value?.toLowerCase().includes(query)))
  }, [patients, search])

  const startNew = () => {
    setSelectedId('')
    setForm(emptyForm)
    setEditing(false)
    setFormError('')
    setNotice('')
  }

  const startEdit = () => {
    if (!selectedPatient) return
    setForm({
      firstName: selectedPatient.firstName ?? selectedPatient.fullName.split(' ')[0] ?? '',
      lastName: selectedPatient.lastName ?? selectedPatient.fullName.split(' ').slice(1).join(' '),
      dateOfBirth: selectedPatient.dateOfBirth ? new Date(selectedPatient.dateOfBirth).toISOString().slice(0, 10) : '',
      gender: selectedPatient.gender ?? '', phone: selectedPatient.phone ?? '', email: selectedPatient.email ?? '',
      address: selectedPatient.address ?? '', emergencyContactName: selectedPatient.emergencyContactName ?? '',
      emergencyContactPhone: selectedPatient.emergencyContactPhone ?? '',
    })
    setEditing(true)
    setFormError('')
    setNotice('')
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')
    setNotice('')
    if (!form.firstName.trim() || !form.lastName.trim() || !form.dateOfBirth || !form.gender || !form.phone.trim()) {
      setFormError('First name, last name, date of birth, gender, and phone are required.')
      return
    }
    if (new Date(form.dateOfBirth) > new Date()) {
      setFormError('Date of birth cannot be in the future.')
      return
    }
    setSaving(true)
    const payload = {
      firstName: form.firstName.trim(), lastName: form.lastName.trim(), dateOfBirth: form.dateOfBirth,
      gender: form.gender, phone: form.phone.trim(), email: form.email.trim() || undefined,
      address: form.address.trim() || undefined, emergencyContactName: form.emergencyContactName.trim() || undefined,
      emergencyContactPhone: form.emergencyContactPhone.trim() || undefined,
    }
    try {
      if (editing && selectedPatient) {
        await api.patch(`/patients/${selectedPatient.id}`, payload)
        setNotice('Patient details updated successfully.')
      } else {
        const response = await api.post('/patients', payload)
        const created = response.data as Patient
        setNotice(`Patient registered successfully${created.patientNumber ? ` — ${created.patientNumber}` : ''}.`)
        if (created.id) setSelectedId(created.id)
      }
      await loadPatients()
      setEditing(false)
      setForm(emptyForm)
    } catch (requestError) {
      setFormError(getErrorMessage(requestError, 'Patient information could not be saved.'))
    } finally {
      setSaving(false)
    }
  }

  const cancelEdit = () => {
    setEditing(false)
    setForm(emptyForm)
    setFormError('')
  }

  return <>
    <PageHeader eyebrow="Patient management" title="Patients" description="Register patients, find their records, and maintain accurate contact information."
      action={<button className="button button-primary" onClick={startNew}>+ Register patient</button>} />

    {notice && <div className="patient-notice" role="status">{notice}</div>}

    <div className="patient-workspace">
      <section className="panel patient-directory">
        <div className="panel-heading"><div><p className="eyebrow">Patient directory</p><h2>Registered patients</h2></div><span className="count-badge">{patients.length}</span></div>
        <label className="patient-search"><span>Search records</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name, patient number, phone or email" /></label>
        {loading ? <LoadingState label="Loading patient records…" /> : error ? <ErrorState message={error} onRetry={() => void loadPatients()} /> : filteredPatients.length === 0 ? <EmptyState title={patients.length ? 'No matching patients' : 'No patients registered'} body={patients.length ? 'Try another search term.' : 'Register the first patient to begin building the clinic directory.'} /> : <div className="patient-list" role="list">{filteredPatients.map((patient) => <button className={`patient-list-item ${selectedId === patient.id && !editing ? 'selected' : ''}`} key={patient.id} onClick={() => { setSelectedId(patient.id); setEditing(false); setFormError('') }} role="listitem"><span className="patient-initials">{patient.fullName.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span><span className="patient-list-copy"><strong>{patient.fullName}</strong><small>{patient.patientNumber}</small><small>{patient.phone || 'No phone recorded'}</small></span><span className="patient-chevron">›</span></button>)}</div>}
        <button className="button button-secondary patient-refresh" onClick={() => void loadPatients()} disabled={loading}>Refresh directory</button>
      </section>

      <section className="panel patient-detail-panel">
        {editing || !selectedPatient ? <>
          <div className="panel-heading"><div><p className="eyebrow">{editing ? 'Update record' : 'New patient'}</p><h2>{editing ? 'Edit patient details' : 'Patient registration'}</h2></div><span className="panel-icon">{editing ? '✎' : '+'}</span></div>
          <form className="form-stack" onSubmit={submit}>
            <div className="patient-form-grid">
              <label>First name *<input required value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} placeholder="e.g. Amina" /></label>
              <label>Last name *<input required value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} placeholder="e.g. Nakato" /></label>
              <label>Date of birth *<input required type="date" max={new Date().toISOString().slice(0, 10)} value={form.dateOfBirth} onChange={(event) => setForm({ ...form, dateOfBirth: event.target.value })} /></label>
              <label>Gender *<select required value={form.gender} onChange={(event) => setForm({ ...form, gender: event.target.value })}><option value="">Select gender</option><option value="Female">Female</option><option value="Male">Male</option><option value="Other">Other</option><option value="Prefer not to say">Prefer not to say</option></select></label>
              <label>Phone number *<input required type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="e.g. 07XX XXX XXX" /></label>
              <label>Email address<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="name@example.com" /></label>
              <label className="patient-full-width">Address<input value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} placeholder="Area, district" /></label>
            </div>
            <div className="patient-form-section"><strong>Emergency contact</strong><span>Optional contact details for urgent communication.</span></div>
            <div className="patient-form-grid"><label>Contact name<input value={form.emergencyContactName} onChange={(event) => setForm({ ...form, emergencyContactName: event.target.value })} /></label><label>Contact phone<input type="tel" value={form.emergencyContactPhone} onChange={(event) => setForm({ ...form, emergencyContactPhone: event.target.value })} /></label></div>
            {formError && <p className="form-error" role="alert">{formError}</p>}
            <div className="patient-form-actions"><button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Register patient'}</button>{editing && <button type="button" className="button button-secondary" onClick={cancelEdit}>Cancel</button>}</div>
            <p className="patient-privacy-note">Use this system with authorized clinic access only. Enter accurate information and protect patient confidentiality.</p>
          </form>
        </> : <>
          <div className="panel-heading"><div><p className="eyebrow">Patient profile</p><h2>Patient details</h2></div><button className="button button-secondary" onClick={startEdit}>Edit details</button></div>
          <div className="patient-profile-heading"><span className="patient-profile-avatar">{selectedPatient.fullName.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span><div><h3>{selectedPatient.fullName}</h3><span>{selectedPatient.patientNumber}</span></div></div>
          <div className="patient-profile-grid">
            <div><small>Date of birth</small><strong>{displayDate(selectedPatient.dateOfBirth)}</strong></div>
            <div><small>Gender</small><strong>{selectedPatient.gender || 'Not provided'}</strong></div>
            <div><small>Phone</small><strong>{selectedPatient.phone || 'Not provided'}</strong></div>
            <div><small>Email</small><strong>{selectedPatient.email || 'Not provided'}</strong></div>
            <div className="patient-full-width"><small>Address</small><strong>{selectedPatient.address || 'Not provided'}</strong></div>
            <div><small>Emergency contact</small><strong>{selectedPatient.emergencyContactName || 'Not provided'}</strong></div>
            <div><small>Emergency phone</small><strong>{selectedPatient.emergencyContactPhone || 'Not provided'}</strong></div>
            <div><small>Registered on</small><strong>{displayDate(selectedPatient.createdAt)}</strong></div>
          </div>
          <div className="patient-profile-footnote">Visit history will appear here when the clinic visit workflow is connected.</div>
        </>}
      </section>
    </div>
  </>
}
