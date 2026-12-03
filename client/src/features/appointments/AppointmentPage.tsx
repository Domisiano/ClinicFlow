import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { api, getErrorMessage, listData, type Appointment, type Department, type Patient } from '../../shared/api'
import { EmptyState, ErrorState, LoadingState, PageHeader, StatusPill } from '../../shared/ui'

export function AppointmentPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [patientId, setPatientId] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [scheduledAt, setScheduledAt] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [appointmentResponse, patientResponse, departmentResponse] = await Promise.all([
        api.get('/appointments'),
        api.get('/patients'),
        api.get('/departments'),
      ])
      setAppointments(listData(appointmentResponse.data))
      setPatients(listData(patientResponse.data))
      setDepartments(listData(departmentResponse.data))
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Appointments could not be loaded from the API.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => { void load() }, 0)
    return () => window.clearTimeout(timer)
  }, [])

  const createAppointment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!patientId || !departmentId || !scheduledAt) {
      setFormError('Choose a patient, department, and appointment time.')
      return
    }
    setSaving(true)
    setFormError('')
    try {
      await api.post('/appointments', { patientId, departmentId, scheduledAt: new Date(scheduledAt).toISOString() })
      setPatientId('')
      setDepartmentId('')
      setScheduledAt('')
      await load()
    } catch (requestError) {
      setFormError(getErrorMessage(requestError, 'The appointment could not be created.'))
    } finally {
      setSaving(false)
    }
  }

  return <>
    <PageHeader eyebrow="Scheduling" title="Appointments" description="Create and track scheduled visits across the clinic." />
    <div className="content-grid two-column">
      <section className="panel"><div className="panel-heading"><div><p className="eyebrow">New booking</p><h2>Schedule an appointment</h2></div><span className="panel-icon">+</span></div>
        <form className="form-stack" onSubmit={createAppointment}>
          <label>Patient<select value={patientId} onChange={(event) => setPatientId(event.target.value)}><option value="">Select a patient</option>{patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.fullName} · {patient.patientNumber}</option>)}</select></label>
          <label>Department<select value={departmentId} onChange={(event) => setDepartmentId(event.target.value)}><option value="">Select a department</option>{departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}</select></label>
          <label>Date and time<input type="datetime-local" value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} /></label>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : 'Create appointment'}</button>
        </form>
      </section>
      <section className="panel"><div className="panel-heading"><div><p className="eyebrow">Today</p><h2>Appointment list</h2></div><span className="count-badge">{appointments.length}</span></div>
        {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : appointments.length === 0 ? <EmptyState title="No appointments yet" body="Appointments created through the form will appear here." /> : <div className="table-wrap"><table><thead><tr><th>Patient</th><th>Department</th><th>Scheduled</th><th>Status</th></tr></thead><tbody>{appointments.map((appointment) => <tr key={appointment.id}><td><strong>{appointment.patient?.fullName ?? appointment.patientId}</strong><small>{appointment.patient?.patientNumber}</small></td><td>{appointment.department?.name ?? appointment.departmentId}</td><td>{new Date(appointment.scheduledAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</td><td><StatusPill value={appointment.status} /></td></tr>)}</tbody></table></div>}
      </section>
    </div>
  </>
}
