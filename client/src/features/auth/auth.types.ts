export type ClinicRole = 'ADMIN' | 'DOCTOR' | 'RECEPTIONIST' | 'LAB_TECHNICIAN' | 'PHARMACIST'

export type AuthUser = {
  id: string
  fullName: string
  email: string
  role: ClinicRole
}

export type LoginResponse = {
  accessToken: string
  user: AuthUser
}
