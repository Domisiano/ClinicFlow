import { useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from './useAuth'
import './auth.css'

type LocationState = { from?: { pathname?: string } }

export function LoginPage() {
  const { login, isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isAuthenticated && user) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/patients'} replace />
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const authenticatedUser = await login(email, password)
      const state = location.state as LocationState | null
      const requestedPath = state?.from?.pathname
      navigate(requestedPath && requestedPath !== '/login' ? requestedPath : authenticatedUser.role === 'ADMIN' ? '/admin' : '/patients', { replace: true })
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Sign in failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return <main className="auth-page">
    <section className="auth-brand-panel">
      <div className="auth-brand">
        <span className="auth-brand-mark">C</span>
        <span><strong>ClinicFlow</strong><small>Clinic operations platform</small></span>
      </div>
      <div className="auth-brand-message">
        <span className="auth-kicker">CONNECTED CARE OPERATIONS</span>
        <h1>Every step of care, working together.</h1>
        <p>One coordinated workspace for clinic teams, patient records and daily operations.</p>
      </div>
      <div className="auth-brand-footer">Secure staff access - Development environment</div>
    </section>
    <section className="auth-form-panel">
      <div className="auth-form-wrap">
        <span className="auth-kicker">STAFF WORKSPACE</span>
        <h2>Welcome back</h2>
        <p className="auth-subtitle">Sign in with the account provided by your clinic administrator.</p>
        <form className="auth-form" onSubmit={submit}>
          <label htmlFor="login-email">Email address</label>
          <input id="login-email" type="email" autoComplete="username" required value={email}
            onChange={(event) => setEmail(event.target.value)} placeholder="you@clinic.org" />
          <label htmlFor="login-password">Password</label>
          <input id="login-password" type="password" autoComplete="current-password" required value={password}
            onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign in securely'}
          </button>
        </form>
        <p className="auth-account-note">Need an account? Contact your clinic administrator. Public self-registration is not available.</p>
        <p className="auth-security-note">For authorized clinic personnel only. Protect your password and sign out when finished.</p>
      </div>
    </section>
  </main>
}
