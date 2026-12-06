
import { useState } from 'react'

type Period = 'Today' | 'This week' | 'This month'

type Metric = {
  title: string
  value: string
  change: string
  description: string
  icon: string
  tone: string
}

const dashboardData: Record<Period, Metric[]> = {
  Today: [
    { title: 'Registered Patients', value: '1,284', change: '+12.8%', description: 'Total registered patients', icon: '♙', tone: 'teal' },
    { title: "Today's Appointments", value: '86', change: '+8.2%', description: 'Appointments scheduled today', icon: '▦', tone: 'blue' },
    { title: 'Patients Waiting', value: '17', change: 'Live queue', description: 'Currently awaiting service', icon: '◷', tone: 'amber' },
    { title: 'Completed Visits', value: '42', change: '48.8% complete', description: 'Visits completed today', icon: '✓', tone: 'purple' },
  ],
  'This week': [
    { title: 'Registered Patients', value: '1,342', change: '+15.4%', description: 'Total registered patients', icon: '♙', tone: 'teal' },
    { title: 'Appointments', value: '426', change: '+10.1%', description: 'Appointments this week', icon: '▦', tone: 'blue' },
    { title: 'Patients Waiting', value: '23', change: 'Current snapshot', description: 'Currently awaiting service', icon: '◷', tone: 'amber' },
    { title: 'Completed Visits', value: '351', change: '82.4% complete', description: 'Visits completed this week', icon: '✓', tone: 'purple' },
  ],
  'This month': [
    { title: 'Registered Patients', value: '1,518', change: '+21.6%', description: 'Total registered patients', icon: '♙', tone: 'teal' },
    { title: 'Appointments', value: '1,684', change: '+13.7%', description: 'Appointments this month', icon: '▦', tone: 'blue' },
    { title: 'Patients Waiting', value: '17', change: 'Current snapshot', description: 'Currently awaiting service', icon: '◷', tone: 'amber' },
    { title: 'Completed Visits', value: '1,402', change: '83.3% complete', description: 'Visits completed this month', icon: '✓', tone: 'purple' },
  ],
}

const departments = [
  { name: 'Outpatient', patients: 38, percentage: 88, color: 'teal' },
  { name: 'Laboratory', patients: 24, percentage: 65, color: 'blue' },
  { name: 'Pharmacy', patients: 19, percentage: 52, color: 'purple' },
  { name: 'Maternity', patients: 12, percentage: 36, color: 'amber' },
]

const journeyStages = [
  { name: 'Registration', count: 86, percentage: 100 },
  { name: 'Triage', count: 72, percentage: 84 },
  { name: 'Consultation', count: 51, percentage: 59 },
  { name: 'Laboratory', count: 28, percentage: 33 },
  { name: 'Pharmacy', count: 19, percentage: 22 },
  { name: 'Checkout', count: 42, percentage: 49 },
]

const activity = [
  { initials: 'JM', name: 'Patient registration completed', detail: 'Reception · Patient CF-1024', time: '2 min ago', color: 'teal' },
  { initials: 'DK', name: 'Consultation completed', detail: 'Outpatient · Patient CF-1019', time: '8 min ago', color: 'blue' },
  { initials: 'AL', name: 'Laboratory results recorded', detail: 'Laboratory · Patient CF-1016', time: '14 min ago', color: 'purple' },
  { initials: 'SM', name: 'Prescription dispensed', detail: 'Pharmacy · Patient CF-1012', time: '21 min ago', color: 'amber' },
]

const alerts = [
  { level: 'warning', title: 'Outpatient workload is high', detail: 'Current workload is approaching the department capacity.' },
  { level: 'info', title: 'Laboratory activity increasing', detail: 'Several patients are currently awaiting laboratory services.' },
]

const waitingTrend = [34, 48, 40, 65, 53, 76, 61, 85, 72, 58, 68, 46]

export function AdminDashboard() {
  const [period, setPeriod] = useState<Period>('Today')

  const metrics = dashboardData[period]

  return (
    <section className="admin-dashboard">

      {/* Dashboard heading */}
      <div className="dashboard-heading">
        <div>
          <p className="dashboard-eyebrow">CLINIC OPERATIONS / OVERVIEW</p>
          <h1>Command Centre</h1>
          <p>Your clinic at a glance. Monitor activity, patient flow and operational performance.</p>
        </div>

        <div className="dashboard-heading-actions">
          <span className="dashboard-status">Simulation mode</span>
          <span className="dashboard-date">◷ Operational overview</span>
        </div>
      </div>

      {/* Dashboard controls */}
      <div className="dashboard-toolbar">
        <div>
          <strong>Performance overview</strong>
          <span>Illustrative operational statistics</span>
        </div>

        <div className="period-selector" aria-label="Analytics period">
          {(['Today', 'This week', 'This month'] as Period[]).map((item) => (
            <button
              key={item}
              type="button"
              className={period === item ? 'period-button active' : 'period-button'}
              onClick={() => setPeriod(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* KPI metrics */}
      <div className="metrics-grid">
        {metrics.map((metric) => (
          <article className="metric-card" key={metric.title}>
            <div className="metric-card-top">
              <span>{metric.title}</span>
              <span className={`metric-icon metric-${metric.tone}`}>{metric.icon}</span>
            </div>

            <strong className="metric-value">{metric.value}</strong>

            <div className="metric-card-bottom">
              <span className="metric-change">{metric.change}</span>
              <span>{metric.description}</span>
            </div>
          </article>
        ))}
      </div>

      {/* Patient journey */}
      <div className="dashboard-panel journey-overview">
        <div className="section-heading">
          <div>
            <p className="dashboard-eyebrow">PATIENT EXPERIENCE</p>
            <h2>Smart Patient Journey</h2>
            <p>Monitor patients moving through the clinic's service stages.</p>
          </div>
          <span className="section-tag">6 journey stages</span>
        </div>

        <div className="journey-flow">
          {journeyStages.map((stage, index) => (
            <div className="journey-flow-item" key={stage.name}>
              <div className="journey-stage-top">
                <span className="journey-stage-number">0{index + 1}</span>
                <strong>{stage.count}</strong>
              </div>
              <div className="journey-stage-bar">
                <div style={{ width: `${stage.percentage}%` }} />
              </div>
              <span className="journey-stage-name">{stage.name}</span>
              <span className="journey-stage-percentage">{stage.percentage}% of registrations</span>
            </div>
          ))}
        </div>
      </div>

      {/* Analytics */}
      <div className="dashboard-analytics-grid">

        <article className="dashboard-panel">
          <div className="section-heading">
            <div>
              <p className="dashboard-eyebrow">SERVICE DISTRIBUTION</p>
              <h2>Department workload</h2>
              <p>Illustrative patient activity by department.</p>
            </div>
            <span className="panel-icon">▥</span>
          </div>

          <div className="department-list">
            {departments.map((department) => (
              <div className="department-item" key={department.name}>
                <div className="department-info">
                  <strong>{department.name}</strong>
                  <span>{department.patients} patients</span>
                </div>
                <div className="department-track">
                  <div
                    className={`department-fill fill-${department.color}`}
                    style={{ width: `${department.percentage}%` }}
                  />
                </div>
                <span className="department-percentage">{department.percentage}%</span>
              </div>
            ))}
          </div>
        </article>

        <article className="dashboard-panel">
          <div className="section-heading">
            <div>
              <p className="dashboard-eyebrow">QUEUE INTELLIGENCE</p>
              <h2>Waiting-time activity</h2>
              <p>Illustrative waiting-time trend throughout the day.</p>
            </div>
            <span className="panel-icon">◷</span>
          </div>

          <div className="waiting-chart">
            <div className="waiting-chart-grid">
              {[25, 50, 75, 100].map((line) => (
                <div className="chart-grid-line" key={line}>
                  <span>{line} min</span>
                </div>
              ))}
            </div>

            <div className="waiting-bars">
              {waitingTrend.map((value, index) => (
                <div className="waiting-bar-column" key={index}>
                  <div
                    className="waiting-bar"
                    style={{ height: `${value}%` }}
                    title={`${value} minutes`}
                  />
                  <span>{index % 2 === 0 ? `${8 + index / 2}:00` : ''}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="waiting-summary">
            <div>
              <strong>58 min</strong>
              <span>Illustrative average wait</span>
            </div>
            <div>
              <strong>85 min</strong>
              <span>Peak waiting time</span>
            </div>
          </div>
        </article>
      </div>

      {/* Activity and alerts */}
      <div className="dashboard-analytics-grid">

        <article className="dashboard-panel">
          <div className="section-heading">
            <div>
              <p className="dashboard-eyebrow">LIVE OPERATIONS</p>
              <h2>Recent clinic activity</h2>
              <p>Sample events from the simulated clinic environment.</p>
            </div>
            <span className="section-tag">Sample feed</span>
          </div>

          <div className="activity-list">
            {activity.map((item, index) => (
              <div className="activity-item" key={index}>
                <span className={`activity-avatar avatar-${item.color}`}>{item.initials}</span>
                <div className="activity-details">
                  <strong>{item.name}</strong>
                  <span>{item.detail}</span>
                </div>
                <time>{item.time}</time>
              </div>
            ))}
          </div>
        </article>

        <article className="dashboard-panel">
          <div className="section-heading">
            <div>
              <p className="dashboard-eyebrow">ATTENTION REQUIRED</p>
              <h2>Operational alerts</h2>
              <p>Illustrative system-generated notifications.</p>
            </div>
            <span className="alert-count">{alerts.length}</span>
          </div>

          <div className="alert-list">
            {alerts.map((alert) => (
              <div className={`alert-item alert-${alert.level}`} key={alert.title}>
                <span className="alert-symbol">{alert.level === 'warning' ? '!' : 'i'}</span>
                <div>
                  <strong>{alert.title}</strong>
                  <p>{alert.detail}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="alert-footer">
            All figures and events are simulated demonstration data.
          </div>
        </article>
      </div>

      <p className="dashboard-disclaimer">
        Demonstration environment · All statistics, patient identifiers, activities and alerts are synthetic.
        No real patient records are displayed.
      </p>
    </section>
  )
}
