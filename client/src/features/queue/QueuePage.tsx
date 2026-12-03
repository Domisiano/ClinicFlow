import { useEffect, useState } from 'react'
import { api, getErrorMessage, listData, type QueueEntry } from '../../shared/api'
import { EmptyState, ErrorState, LoadingState, PageHeader, StatusPill } from '../../shared/ui'

const queueStatuses = ['WAITING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const

export function QueuePage() {
  const [entries, setEntries] = useState<QueueEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get('/queue')
      setEntries(listData(response.data))
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'The reception queue could not be loaded from the API.'))
    } finally { setLoading(false) }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => { void load() }, 0)
    return () => window.clearTimeout(timer)
  }, [])

  const updateStatus = async (entry: QueueEntry, status: string) => {
    setUpdating(entry.id)
    setError('')
    try {
      await api.patch(`/queue/${entry.id}/status`, { status })
      await load()
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Queue status could not be updated.'))
    } finally { setUpdating('') }
  }

  return <>
    <PageHeader eyebrow="Reception" title="Live queue" description="Check patients in and move each visit through the clinic queue." action={<button className="button button-secondary" onClick={() => void load()}>Refresh queue</button>} />
    {loading ? <LoadingState label="Loading the current queue…" /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : entries.length === 0 ? <EmptyState title="The queue is clear" body="Checked-in visits will appear here as they are received." /> : <section className="panel"><div className="queue-list">{entries.map((entry, index) => <article className="queue-row" key={entry.id}><div className="queue-number">{String(index + 1).padStart(2, '0')}</div><div className="queue-main"><div className="queue-title"><strong>{entry.patient?.fullName ?? entry.visit?.patient?.fullName ?? 'Patient visit'}</strong><StatusPill value={entry.status} /></div><span>Visit {entry.visitId} · {entry.department?.name ?? entry.departmentId}</span></div><select aria-label={`Update status for queue entry ${entry.id}`} disabled={updating === entry.id} value={entry.status} onChange={(event) => void updateStatus(entry, event.target.value)}>{queueStatuses.map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}</select></article>)}</div></section>}
  </>
}
