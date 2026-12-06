import { NavLink, Outlet, Route, Routes } from 'react-router-dom'
import { AppointmentPage } from './features/appointments/AppointmentPage'
import { JourneyPage } from './features/journey/JourneyPage'
import { QueuePage } from './features/queue/QueuePage'
import { PatientsPage } from './features/patients/PatientsPage'
import { AdminDashboard } from './features/admin/AdminDashboard'
import { AuditLogsPage, DepartmentManagementPage, NotificationsPage, ReportsPage, StaffManagementPage } from './features/admin/AdminWorkspace'
import './App.css'

function AppShell() {
  return <div className="app-shell"><aside className="sidebar"><div className="brand"><div className="brand-mark">C</div><div><strong>ClinicFlow</strong><span>Operations workspace</span></div></div><nav className="primary-nav" aria-label="Main navigation"><NavLink to="/patients"><span className="nav-icon">♙</span>Patients</NavLink><NavLink to="/appointments"><span className="nav-icon">◷</span>Appointments</NavLink><NavLink to="/queue"><span className="nav-icon">≡</span>Reception queue</NavLink><NavLink to="/journey"><span className="nav-icon">◇</span>Patient journey</NavLink><NavLink to="/admin">Command Centre</NavLink><NavLink to="/admin/staff">Staff</NavLink><NavLink to="/admin/departments">Departments</NavLink><NavLink to="/admin/notifications">Notifications</NavLink><NavLink to="/admin/reports">Reports</NavLink><NavLink to="/admin/audit-logs">Audit logs</NavLink></nav><div className="sidebar-footer"><span className="online-dot" />Connected workspace</div></aside><main className="main-content"><header className="topbar"><div><span className="topbar-label">Clinic operations</span><strong>Good morning, team</strong></div><div className="topbar-meta"><span className="environment-badge">Development</span><div className="avatar">CF</div></div></header><div className="page-content"><Outlet /></div></main></div>
}

function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<PatientsPage />} />
        <Route path="patients" element={<PatientsPage />} />
        <Route path="appointments" element={<AppointmentPage />} />
        <Route path="queue" element={<QueuePage />} />
        <Route path="journey" element={<JourneyPage />} />
        <Route path="admin" element={<AdminDashboard />} />
        <Route path="admin/staff" element={<StaffManagementPage />} />
        <Route path="admin/departments" element={<DepartmentManagementPage />} />
        <Route path="admin/notifications" element={<NotificationsPage />} />
        <Route path="admin/reports" element={<ReportsPage />} />
        <Route path="admin/audit-logs" element={<AuditLogsPage />} />
        <Route path="*" element={<PatientsPage />} />
      </Route>
    </Routes>
  )
}

export default App
