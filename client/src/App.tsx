import { NavLink, Outlet, Route, Routes, useNavigate } from 'react-router-dom'
import { AppointmentPage } from './features/appointments/AppointmentPage'
import { JourneyPage } from './features/journey/JourneyPage'
import { QueuePage } from './features/queue/QueuePage'
import { PatientsPage } from './features/patients/PatientsPage'
import { AdminDashboard } from './features/admin/AdminDashboard'
import { AuditLogsPage, DepartmentManagementPage, NotificationsPage, ReportsPage, StaffManagementPage } from './features/admin/AdminWorkspace'
import { AuthProvider } from './features/auth/AuthContext'
import { useAuth } from './features/auth/useAuth'
import { ProtectedRoute } from './features/auth/ProtectedRoute'
import { LoginPage } from './features/auth/LoginPage'
import { AccessDeniedPage } from './features/auth/AccessDeniedPage'
import type { ClinicRole } from './features/auth/auth.types'
import './App.css'
import './features/auth/auth.css'

function AppShell() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const isAdmin = user?.role === 'ADMIN'
  const initials = user?.fullName.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'CF'

  const signOut = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">C</div><div><strong>ClinicFlow</strong><span>Operations workspace</span></div></div>
      <nav className="primary-nav" aria-label="Main navigation">
        <NavLink to="/patients"><span className="nav-icon">Ã¢â„¢â„¢</span>Patients</NavLink>
        <NavLink to="/appointments"><span className="nav-icon">Ã¢â€”Â·</span>Appointments</NavLink>
        <NavLink to="/queue"><span className="nav-icon">Ã¢â€°Â¡</span>Reception queue</NavLink>
        <NavLink to="/journey"><span className="nav-icon">Ã¢â€”â€¡</span>Patient journey</NavLink>
        {isAdmin && <>
          <NavLink to="/admin">Command Centre</NavLink>
          <NavLink to="/admin/staff">Staff</NavLink>
          <NavLink to="/admin/departments">Departments</NavLink>
          <NavLink to="/admin/notifications">Notifications</NavLink>
          <NavLink to="/admin/reports">Reports</NavLink>
          <NavLink to="/admin/audit-logs">Audit logs</NavLink>
        </>}
      </nav>
      <div className="sidebar-footer"><span className="online-dot" />Authenticated workspace</div>
    </aside>
    <main className="main-content">
      <header className="topbar">
        <div><span className="topbar-label">Clinic operations - {user?.role.replace('_', ' ')}</span><strong>Welcome, {user?.fullName ?? 'team'}</strong></div>
        <div className="topbar-meta"><span className="environment-badge">Development</span><div className="avatar" title={user?.email}>{initials}</div><button className="button button-secondary" onClick={signOut}>Sign out</button></div>
      </header>
      <div className="page-content"><Outlet /></div>
    </main>
  </div>
}

function AppRoutes() {
  const allStaffRoles: ClinicRole[] = ['ADMIN', 'DOCTOR', 'RECEPTIONIST', 'LAB_TECHNICIAN', 'PHARMACIST']
  return <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/access-denied" element={<ProtectedRoute />}><Route index element={<AccessDeniedPage />} /></Route>
    <Route element={<ProtectedRoute allowedRoles={allStaffRoles} />}>
      <Route element={<AppShell />}>
        <Route index element={<PatientsPage />} />
        <Route path="patients" element={<PatientsPage />} />
        <Route path="appointments" element={<AppointmentPage />} />
        <Route path="queue" element={<QueuePage />} />
        <Route path="journey" element={<JourneyPage />} />
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route path="admin" element={<AdminDashboard />} />
          <Route path="admin/staff" element={<StaffManagementPage />} />
          <Route path="admin/departments" element={<DepartmentManagementPage />} />
          <Route path="admin/notifications" element={<NotificationsPage />} />
          <Route path="admin/reports" element={<ReportsPage />} />
          <Route path="admin/audit-logs" element={<AuditLogsPage />} />
        </Route>
        <Route path="*" element={<PatientsPage />} />
      </Route>
    </Route>
  </Routes>
}

function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>
}

export default App
