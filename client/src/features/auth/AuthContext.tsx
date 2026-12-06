import { useState } from 'react'
import type { ReactNode } from 'react'
import axios from 'axios'
import { api, AUTH_TOKEN_KEY } from '../../shared/api'
import type { AuthUser, ClinicRole, LoginResponse } from './auth.types'
import { AuthContext } from './auth-context'

const USER_KEY = 'clinicflow.auth.user'

const VALID_ROLES: ClinicRole[] = [
  'ADMIN',
  'DOCTOR',
  'RECEPTIONIST',
  'LAB_TECHNICIAN',
  'PHARMACIST',
]

function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== 'object') return false

  const user = value as Record<string, unknown>

  return (
    typeof user.id === 'string' &&
    typeof user.fullName === 'string' &&
    typeof user.email === 'string' &&
    typeof user.role === 'string' &&
    VALID_ROLES.includes(user.role as ClinicRole)
  )
}

function clearStoredSession() {
  sessionStorage.removeItem(AUTH_TOKEN_KEY)
  sessionStorage.removeItem(USER_KEY)
}

function readStoredUser(): AuthUser | null {
  try {
    const token = sessionStorage.getItem(AUTH_TOKEN_KEY)
    const value = sessionStorage.getItem(USER_KEY)

    if (!token || !value) {
      clearStoredSession()
      return null
    }

    const parsed: unknown = JSON.parse(value)

    if (!isAuthUser(parsed)) {
      clearStoredSession()
      return null
    }

    return parsed
  } catch {
    clearStoredSession()
    return null
  }
}

function isLoginResponse(value: unknown): value is LoginResponse {
  if (!value || typeof value !== 'object') return false

  const response = value as Record<string, unknown>

  return (
    typeof response.accessToken === 'string' &&
    response.accessToken.length > 0 &&
    isAuthUser(response.user)
  )
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(readStoredUser)

  const logout = () => {
    clearStoredSession()
    setUser(null)
  }

  const login = async (email: string, password: string): Promise<AuthUser> => {
    try {
      const response = await api.post<LoginResponse>('/auth/login', {
        email: email.trim().toLowerCase(),
        password,
      })

      if (!isLoginResponse(response.data)) {
        throw new Error('The server returned an invalid login response.')
      }

      const { accessToken, user: authenticatedUser } = response.data

      sessionStorage.setItem(AUTH_TOKEN_KEY, accessToken)
      sessionStorage.setItem(USER_KEY, JSON.stringify(authenticatedUser))
      setUser(authenticatedUser)
      return authenticatedUser
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message

        if (error.response?.status === 401) {
          throw new Error('The email or password is incorrect.', { cause: error })
        }

        if (typeof message === 'string') {
          throw new Error(message, { cause: error })
        }

        if (Array.isArray(message)) {
          throw new Error(message.join(', '), { cause: error })
        }

        if (!error.response) {
          throw new Error(
            'Cannot reach ClinicFlow. Check that the API is running.',
            { cause: error },
          )
        }
      }

      if (error instanceof Error) throw error

      throw new Error('Sign in failed. Please try again.', { cause: error })
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user && sessionStorage.getItem(AUTH_TOKEN_KEY)),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
