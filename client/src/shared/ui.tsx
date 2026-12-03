import type { ReactNode } from 'react'

export function StatusPill({ value }: { value: string }) {
  return <span className={`status status-${value.toLowerCase()}`}>{value.replaceAll('_', ' ')}</span>
}

export function LoadingState({ label = 'Loading records…' }: { label?: string }) {
  return <div className="state-card"><span className="spinner" aria-hidden="true" />{label}</div>
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return <div className="state-card empty-state"><strong>{title}</strong><span>{body}</span>{action}</div>
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div className="state-card error-state"><strong>Something needs attention</strong><span>{message}</span>{onRetry && <button className="button button-secondary" onClick={onRetry}>Try again</button>}</div>
}

export function PageHeader({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-header"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="page-description">{description}</p></div>{action}</div>
}
