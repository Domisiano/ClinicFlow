import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

export type Patient = {
  id: string
  patientNumber: string
  fullName: string
  firstName?: string | null
  lastName?: string | null
  dateOfBirth?: string | null
  gender?: string | null
  phone?: string | null
  email?: string | null
  address?: string | null
  emergencyContactName?: string | null
  emergencyContactPhone?: string | null
  createdAt?: string | null
}

export type Department = { id: string; name: string }
export type Appointment = {
  id: string; scheduledAt: string; status: 'SCHEDULED' | 'CANCELLED' | 'COMPLETED' | string
  patient?: Patient; patientId: string; departmentId: string; department?: Department
}
export type QueueEntry = {
  id: string; status: 'WAITING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | string
  createdAt: string; updatedAt: string; visitId: string; patient?: Patient
  departmentId: string; department?: Department; visit?: { id: string; patient?: Patient }
}
export type JourneyStage = {
  id: string; stage: 'REGISTRATION' | 'TRIAGE' | 'CONSULTATION' | 'LABORATORY' | 'PHARMACY' | 'CHECKOUT' | string
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED' | string; updatedAt: string
}

export const getErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.message
    if (Array.isArray(detail)) return detail.join(', ')
    if (typeof detail === 'string') return detail
    if (error.response?.status) return `${fallback} (HTTP ${error.response.status})`
  }
  return fallback
}

export const listData = <T,>(payload: T[] | { data?: T[] }) =>
  Array.isArray(payload) ? payload : payload.data ?? []
