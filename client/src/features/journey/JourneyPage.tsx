import { useEffect, useState } from 'react'
import { api, getErrorMessage, listData, type JourneyStage, type QueueEntry } from '../../shared/api'
import { EmptyState, ErrorState, LoadingState, PageHeader, StatusPill } from '../../shared/ui'

const journeyStatuses = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'SKIPPED'] as const
const stageLabels: Record<string, string> = { REGISTRATION: 'Registration', TRIAGE: 'Triage', CONSULTATION: 'Consultation', LABORATORY: 'Laboratory', PHARMACY: 'Pharmacy', CHECKOUT: 'Checkout' }

export function JourneyPage() {
  const [queue, setQueue] = useState<QueueEntry[]>([])
  const [selectedVisit, setSelectedVisit] = useState('')
  const [stages, setStages] = useState<JourneyStage[]>([])
  const [loadingQueue, setLoadingQueue] = useState(true)
  const [loadingJourney, setLoadingJourney] = useState(false)
  const [error, setError] = useState('')

  const loadQueue = async () => {
    setLoadingQueue(true)
    try { const response = await api.get('/queue'); const data = listData<QueueEntry>(response.data); setQueue(data); if (!selectedVisit && data[0]) setSelectedVisit(data[0].visitId) } catch (requestError) { setError(getErrorMessage(requestError, 'Visits could not be loaded from the API.')) } finally { setLoadingQueue(false) }
  }

  const loadJourney = async (visitId: string) => {
    if (!visitId) return
    setLoadingJourney(true)
    setError('')
    try { const response = await api.get(`/visits/${visitId}/journey`); setStages(listData(response.data)) } catch (requestError) { setError(getErrorMessage(requestError, 'Journey stages could not be loaded from the API.')) } finally { setLoadingJourney(false) }
  }

  // Initial queue load intentionally runs once when the screen mounts.
  useEffect(() => {
    const timer = window.setTimeout(() => { void loadQueue() }, 0)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    const timer = window.setTimeout(() => { void loadJourney(selectedVisit) }, 0)
    return () => window.clearTimeout(timer)
  }, [selectedVisit])

  const updateStage = async (stage: JourneyStage, status: string) => {
    try { await api.patch(`/visits/${selectedVisit}/journey`, { stage: stage.stage, status }); await loadJourney(selectedVisit) } catch (requestError) { setError(getErrorMessage(requestError, 'Journey status could not be saved.')) }
  }

  return <>
    <PageHeader eyebrow="Smart Patient Journey" title="Patient progress" description="Review saved journey stages and update the current stage for a visit." />
    <section className="panel journey-selector"><label>Visit<select value={selectedVisit} onChange={(event) => setSelectedVisit(event.target.value)}><option value="">Select a checked-in visit</option>{queue.map((entry) => <option key={entry.id} value={entry.visitId}>{entry.patient?.fullName ?? entry.visit?.patient?.fullName ?? entry.visitId} · {entry.visitId}</option>)}</select></label><span className="helper-text">Stages are retrieved from the API and remain available after reload.</span></section>
    {loadingQueue || loadingJourney ? <LoadingState label="Loading journey stages…" /> : error ? <ErrorState message={error} onRetry={() => { void loadQueue(); void loadJourney(selectedVisit) }} /> : !selectedVisit ? <EmptyState title="Choose a visit" body="A checked-in visit is required before its patient journey can be displayed." /> : stages.length === 0 ? <EmptyState title="No journey stages returned" body="The backend has not returned stages for this visit yet." /> : <section className="panel"><div className="timeline">{stages.map((stage, index) => <article className={`timeline-item stage-${stage.status.toLowerCase()}`} key={stage.id}><div className="timeline-marker">{index + 1}</div><div className="timeline-content"><div className="timeline-heading"><div><strong>{stageLabels[stage.stage] ?? stage.stage}</strong><small>Updated {new Date(stage.updatedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</small></div><StatusPill value={stage.status} /></div><select aria-label={`Update ${stage.stage} status`} value={stage.status} onChange={(event) => void updateStage(stage, event.target.value)}>{journeyStatuses.map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}</select></div></article>)}</div></section>}
  </>
}
