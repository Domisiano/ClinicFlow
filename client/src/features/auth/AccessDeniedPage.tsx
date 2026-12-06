import { Link } from 'react-router-dom'
import { useAuth } from './useAuth'

export function AccessDeniedPage() {
  const { user } = useAuth()
  return <main className="auth-message-page">
    <section className="auth-message-card">
      <span className="auth-kicker">ACCESS RESTRICTED</span>
      <h1>You don't have permission to view this page.</h1>
      <p>Your current account role ({user?.role ?? 'unknown'}) is not authorized for this area. Contact a clinic administrator if you believe this is an error.</p>
      <Link className="auth-submit auth-link-button" to="/patients">Return to workspace</Link>
    </section>
  </main>
}
