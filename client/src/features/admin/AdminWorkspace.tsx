import { type FormEvent, type ReactNode, useEffect, useMemo, useState } from 'react'
import './AdminWorkspace.css'

type StaffStatus = 'ACTIVE' | 'INACTIVE'
type StaffMember = { id: string; name: string; email: string; phone: string; role: string; department: string; status: StaffStatus; createdAt: string }
type Department = { id: string; name: string; description: string; lead: string; status: 'ACTIVE' | 'INACTIVE' }
type Notice = { id: string; title: string; message: string; category: 'SYSTEM' | 'STAFF' | 'OPERATIONS'; createdAt: string; read: boolean }
type AuditEntry = { id: string; action: string; entity: string; detail: string; createdAt: string }
type Store = { staff: StaffMember[]; departments: Department[]; notices: Notice[]; audit: AuditEntry[] }

const STORAGE_KEY = 'clinicflow-admin-demo-v1'
const now = () => new Date().toISOString()
const makeId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`
const seed: Store = {
  staff: [
    { id: 'STF-001', name: 'Grace Namusoke', email: 'grace.namusoke@example.test', phone: '+256 700 000 101', role: 'Administrator', department: 'Administration', status: 'ACTIVE', createdAt: now() },
    { id: 'STF-002', name: 'Daniel Okello', email: 'daniel.okello@example.test', phone: '+256 700 000 102', role: 'Receptionist', department: 'Outpatient', status: 'ACTIVE', createdAt: now() },
    { id: 'STF-003', name: 'Sarah Achieng', email: 'sarah.achieng@example.test', phone: '+256 700 000 103', role: 'Laboratory Technician', department: 'Laboratory', status: 'ACTIVE', createdAt: now() },
  ],
  departments: [
    { id: 'DEP-001', name: 'Administration', description: 'Clinic administration and oversight', lead: 'Grace Namusoke', status: 'ACTIVE' },
    { id: 'DEP-002', name: 'Outpatient', description: 'Reception, triage and outpatient services', lead: 'Daniel Okello', status: 'ACTIVE' },
    { id: 'DEP-003', name: 'Laboratory', description: 'Sample processing and laboratory services', lead: 'Sarah Achieng', status: 'ACTIVE' },
    { id: 'DEP-004', name: 'Pharmacy', description: 'Prescription handling and medicine dispensing', lead: 'Not assigned', status: 'ACTIVE' },
  ],
  notices: [
    { id: 'NTF-001', title: 'Welcome to the administration workspace', message: 'This is a demonstration notification. Connect the API before using it operationally.', category: 'SYSTEM', createdAt: now(), read: false },
    { id: 'NTF-002', title: 'Staff records require review', message: 'Please verify staff assignments and department leads during setup.', category: 'STAFF', createdAt: now(), read: false },
    { id: 'NTF-003', title: 'Department setup', message: 'Confirm the clinic departments with the project team before production use.', category: 'OPERATIONS', createdAt: now(), read: true },
  ],
  audit: [],
}

function loadStore(): Store {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seed
    const parsed = JSON.parse(raw) as Partial<Store>
    return { staff: parsed.staff ?? seed.staff, departments: parsed.departments ?? seed.departments, notices: parsed.notices ?? seed.notices, audit: parsed.audit ?? [] }
  } catch {
    return seed
  }
}

function useAdminStore() {
  const [store, setStore] = useState<Store>(loadStore)
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)) }, [store])
  const record = (action: string, entity: string, detail: string) => ({ id: makeId(), action, entity, detail, createdAt: now() })
  return {
    store,
    addStaff: (item: Omit<StaffMember, 'id' | 'createdAt'>) => setStore(s => ({ ...s, staff: [...s.staff, { ...item, id: `STF-${String(s.staff.length + 1).padStart(3, '0')}`, createdAt: now() }], audit: [record('CREATE', 'Staff', `Added ${item.name}`), ...s.audit] })),
    updateStaff: (item: StaffMember) => setStore(s => ({ ...s, staff: s.staff.map(x => x.id === item.id ? item : x), audit: [record('UPDATE', 'Staff', `Updated ${item.name}`), ...s.audit] })),
    addDepartment: (item: Omit<Department, 'id'>) => setStore(s => ({ ...s, departments: [...s.departments, { ...item, id: `DEP-${String(s.departments.length + 1).padStart(3, '0')}` }], audit: [record('CREATE', 'Department', `Added ${item.name}`), ...s.audit] })),
    updateDepartment: (item: Department) => setStore(s => ({ ...s, departments: s.departments.map(x => x.id === item.id ? item : x), audit: [record('UPDATE', 'Department', `Updated ${item.name}`), ...s.audit] })),
    markRead: (id: string) => setStore(s => ({ ...s, notices: s.notices.map(n => n.id === id ? { ...n, read: true } : n), audit: [record('READ', 'Notification', `Marked ${id} as read`), ...s.audit] })),
    markAllRead: () => setStore(s => ({ ...s, notices: s.notices.map(n => ({ ...n, read: true })), audit: [record('READ_ALL', 'Notification', 'Marked all notifications as read'), ...s.audit] })),
  }
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <header className="aw-heading"><div><p className="aw-eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div>{action}</header>
}

export function StaffManagementPage() {
  const { store, addStaff, updateStaff } = useAdminStore()
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<StaffMember | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [formError, setFormError] = useState('')
  const [form, setForm] = useState({ name: '', email: '', phone: '', role: 'Receptionist', department: 'Outpatient', status: 'ACTIVE' as StaffStatus })
  const departments = store.departments.filter(d => d.status === 'ACTIVE').map(d => d.name)
  const filtered = store.staff.filter(s => `${s.name} ${s.email} ${s.role} ${s.department}`.toLowerCase().includes(query.toLowerCase()))
  const openNew = () => { setEditing(null); setForm({ name: '', email: '', phone: '', role: 'Receptionist', department: departments[0] ?? '', status: 'ACTIVE' }); setFormError(''); setShowForm(true) }
  const openEdit = (member: StaffMember) => { setEditing(member); setForm({ name: member.name, email: member.email, phone: member.phone, role: member.role, department: member.department, status: member.status }); setFormError(''); setShowForm(true) }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.role.trim() || !form.department.trim()) { setFormError('Complete all required fields.'); return }
    if (!/^\S+@\S+\.\S+$/.test(form.email)) { setFormError('Enter a valid email address.'); return }
    const duplicate = store.staff.some(s => s.email.toLowerCase() === form.email.toLowerCase() && s.id !== editing?.id)
    if (duplicate) { setFormError('A staff record with this email already exists.'); return }
    if (editing) updateStaff({ ...editing, ...form })
    else addStaff(form)
    setShowForm(false)
  }
  return <section className="admin-workspace"><PageHeading eyebrow="ADMINISTRATION / PEOPLE" title="Staff management" description="Maintain staff directory details, role assignments and department placement." action={<button className="aw-button aw-primary" onClick={openNew}>＋ Add staff member</button>} />
    <div className="aw-stat-row"><div className="aw-stat"><span>Total staff</span><strong>{store.staff.length}</strong></div><div className="aw-stat"><span>Active staff</span><strong>{store.staff.filter(s => s.status === 'ACTIVE').length}</strong></div><div className="aw-stat"><span>Departments represented</span><strong>{new Set(store.staff.map(s => s.department)).size}</strong></div></div>
    {showForm && <form className="aw-form-card" onSubmit={submit}><div className="aw-card-title"><div><h2>{editing ? 'Edit staff member' : 'Add staff member'}</h2><p>Enter directory information. User login accounts are managed by the authentication module.</p></div><button type="button" className="aw-close" onClick={() => setShowForm(false)} aria-label="Close form">×</button></div><div className="aw-form-grid"><label>Full name *<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label><label>Email address *<input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label><label>Phone number<input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></label><label>Role *<select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}><option>Administrator</option><option>Receptionist</option><option>Doctor</option><option>Nurse</option><option>Laboratory Technician</option><option>Pharmacist</option><option>Records Officer</option></select></label><label>Department *<select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>{departments.map(d => <option key={d}>{d}</option>)}</select></label><label>Status<select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as StaffStatus })}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></label></div>{formError && <p className="aw-error" role="alert">{formError}</p>}<div className="aw-form-actions"><button type="button" className="aw-button aw-light" onClick={() => setShowForm(false)}>Cancel</button><button className="aw-button aw-primary" type="submit">{editing ? 'Save changes' : 'Create staff record'}</button></div></form>}
    <div className="aw-card"><div className="aw-card-title"><div><h2>Staff directory</h2><p>{filtered.length} staff record{filtered.length === 1 ? '' : 's'}</p></div><input className="aw-search" placeholder="Search staff, role or department…" value={query} onChange={e => setQuery(e.target.value)} /></div><div className="aw-table-wrap"><table className="aw-table"><thead><tr><th>Staff member</th><th>Role</th><th>Department</th><th>Contact</th><th>Status</th><th /></tr></thead><tbody>{filtered.map(s => <tr key={s.id}><td><strong>{s.name}</strong><small>{s.id}</small></td><td>{s.role}</td><td>{s.department}</td><td>{s.email}<small>{s.phone || 'No phone provided'}</small></td><td><span className={`aw-pill ${s.status === 'ACTIVE' ? 'is-active' : 'is-muted'}`}>{s.status}</span></td><td><button className="aw-text-button" onClick={() => openEdit(s)}>Edit</button></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="aw-empty">No staff records match your search.</div>}</div></div>
    <p className="aw-demo-note">Demonstration mode: changes are saved in this browser only. Staff login accounts and permissions are not created here.</p>
  </section>
}

export function DepartmentManagementPage() {
  const { store, addDepartment, updateDepartment } = useAdminStore()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Department | null>(null)
  const [form, setForm] = useState({ name: '', description: '', lead: 'Not assigned', status: 'ACTIVE' as Department['status'] })
  const [error, setError] = useState('')
  const openNew = () => { setEditing(null); setForm({ name: '', description: '', lead: 'Not assigned', status: 'ACTIVE' }); setError(''); setShowForm(true) }
  const openEdit = (d: Department) => { setEditing(d); setForm({ name: d.name, description: d.description, lead: d.lead, status: d.status }); setError(''); setShowForm(true) }
  const submit = (event: FormEvent) => { event.preventDefault(); if (!form.name.trim()) { setError('Department name is required.'); return }; if (store.departments.some(d => d.name.toLowerCase() === form.name.trim().toLowerCase() && d.id !== editing?.id)) { setError('A department with this name already exists.'); return }; if (editing) updateDepartment({ ...editing, ...form }); else addDepartment({ ...form }); setShowForm(false) }
  return <section className="admin-workspace"><PageHeading eyebrow="ADMINISTRATION / ORGANIZATION" title="Department management" description="Organize clinic service units and identify their operational leads." action={<button className="aw-button aw-primary" onClick={openNew}>＋ Add department</button>} />
    <div className="aw-stat-row"><div className="aw-stat"><span>Total departments</span><strong>{store.departments.length}</strong></div><div className="aw-stat"><span>Active departments</span><strong>{store.departments.filter(d => d.status === 'ACTIVE').length}</strong></div><div className="aw-stat"><span>Staff assigned</span><strong>{store.staff.filter(s => s.status === 'ACTIVE').length}</strong></div></div>
    {showForm && <form className="aw-form-card" onSubmit={submit}><div className="aw-card-title"><div><h2>{editing ? 'Edit department' : 'Create department'}</h2><p>Department records are demonstration data until the shared API is connected.</p></div><button type="button" className="aw-close" onClick={() => setShowForm(false)}>×</button></div><div className="aw-form-grid"><label>Department name *<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label><label>Department lead<select value={form.lead} onChange={e => setForm({ ...form, lead: e.target.value })}><option>Not assigned</option>{store.staff.filter(s => s.status === 'ACTIVE').map(s => <option key={s.id}>{s.name}</option>)}</select></label><label className="aw-span-2">Description<input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label><label>Status<select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as Department['status'] })}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></label></div>{error && <p className="aw-error">{error}</p>}<div className="aw-form-actions"><button type="button" className="aw-button aw-light" onClick={() => setShowForm(false)}>Cancel</button><button className="aw-button aw-primary">{editing ? 'Save changes' : 'Create department'}</button></div></form>}
    <div className="aw-department-grid">{store.departments.map(d => <article className="aw-department-card" key={d.id}><div className="aw-department-icon">▦</div><div className="aw-department-top"><span className={`aw-pill ${d.status === 'ACTIVE' ? 'is-active' : 'is-muted'}`}>{d.status}</span><button className="aw-text-button" onClick={() => openEdit(d)}>Edit</button></div><h2>{d.name}</h2><p>{d.description || 'No description provided.'}</p><div className="aw-department-footer"><span>Department lead</span><strong>{d.lead}</strong></div><div className="aw-department-footer"><span>Assigned staff</span><strong>{store.staff.filter(s => s.department === d.name && s.status === 'ACTIVE').length}</strong></div></article>)}</div>
    <p className="aw-demo-note">Coordinate department names and schema changes with the shared database owner before connecting this screen to production data.</p>
  </section>
}

export function NotificationsPage() {
  const { store, markRead, markAllRead } = useAdminStore()
  const [filter, setFilter] = useState<'ALL' | 'UNREAD'>('ALL')
  const notices = store.notices.filter(n => filter === 'ALL' || !n.read)
  const unread = store.notices.filter(n => !n.read).length
  return <section className="admin-workspace"><PageHeading eyebrow="ADMINISTRATION / COMMUNICATION" title="Notification centre" description="Review internal operational notices and keep track of unread items." action={<button className="aw-button aw-light" onClick={markAllRead} disabled={!unread}>Mark all as read</button>} />
    <div className="aw-stat-row"><div className="aw-stat"><span>Total notifications</span><strong>{store.notices.length}</strong></div><div className="aw-stat"><span>Unread</span><strong>{unread}</strong></div><div className="aw-stat"><span>Read</span><strong>{store.notices.length - unread}</strong></div></div>
    <div className="aw-card"><div className="aw-card-title"><div><h2>Inbox</h2><p>In-app notifications</p></div><div className="aw-filter-tabs"><button className={filter === 'ALL' ? 'selected' : ''} onClick={() => setFilter('ALL')}>All</button><button className={filter === 'UNREAD' ? 'selected' : ''} onClick={() => setFilter('UNREAD')}>Unread ({unread})</button></div></div><div className="aw-notice-list">{notices.map(n => <article className={`aw-notice ${n.read ? '' : 'unread'}`} key={n.id}><span className={`aw-notice-icon ${n.category.toLowerCase()}`}>{n.category === 'SYSTEM' ? 'i' : n.category === 'STAFF' ? '♙' : '▦'}</span><div className="aw-notice-body"><div className="aw-notice-meta"><span>{n.category}</span><time>{new Date(n.createdAt).toLocaleString()}</time></div><h3>{n.title}</h3><p>{n.message}</p></div>{n.read ? <span className="aw-read-label">Read</span> : <button className="aw-text-button" onClick={() => markRead(n.id)}>Mark read</button>}</article>)}{notices.length === 0 && <div className="aw-empty">You're all caught up. No unread notifications.</div>}</div></div>
    <p className="aw-demo-note">These are sample in-app notices. SMS and email delivery are not configured.</p>
  </section>
}

export function ReportsPage() {
  const { store } = useAdminStore()
  const activeStaff = store.staff.filter(s => s.status === 'ACTIVE').length
  const activeDepartments = store.departments.filter(d => d.status === 'ACTIVE').length
  const unread = store.notices.filter(n => !n.read).length
  const reportRows = useMemo(() => [
    ['Staff records', String(store.staff.length)], ['Active staff', String(activeStaff)], ['Inactive staff', String(store.staff.length - activeStaff)], ['Departments', String(store.departments.length)], ['Active departments', String(activeDepartments)], ['Notifications', String(store.notices.length)], ['Unread notifications', String(unread)], ['Recorded admin actions', String(store.audit.length)],
  ], [store, activeStaff, activeDepartments, unread])
  const exportCsv = () => { const csv = ['Metric,Value', ...reportRows.map(([a, b]) => `"${a}","${b}"`)].join('\n'); const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = 'clinicflow-admin-summary-demo.csv'; link.click(); URL.revokeObjectURL(url) }
  return <section className="admin-workspace"><PageHeading eyebrow="ADMINISTRATION / PERFORMANCE" title="Operational reports" description="Review administration-level summaries and export a simple operational snapshot." action={<button className="aw-button aw-primary" onClick={exportCsv}>↓ Export CSV</button>} />
    <div className="aw-report-grid">{reportRows.slice(0, 4).map(([label, value]) => <div className="aw-report-kpi" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
    <div className="aw-card"><div className="aw-card-title"><div><h2>Administration summary</h2><p>Current browser demonstration dataset · generated {new Date().toLocaleString()}</p></div><span className="aw-pill is-demo">DEMO DATA</span></div><div className="aw-table-wrap"><table className="aw-table"><thead><tr><th>Measure</th><th>Current value</th></tr></thead><tbody>{reportRows.map(([label, value]) => <tr key={label}><td>{label}</td><td><strong>{value}</strong></td></tr>)}</tbody></table></div></div>
    <div className="aw-card"><div className="aw-card-title"><div><h2>Reporting roadmap</h2><p>Metrics that will become available after backend integration.</p></div></div><div className="aw-roadmap"><div><strong>Patient throughput</strong><span>Visits completed by day, week and month</span></div><div><strong>Average waiting time</strong><span>Calculated from actual queue timestamps</span></div><div><strong>Department performance</strong><span>Queue volume and service completion by department</span></div><div><strong>Missed appointments</strong><span>Appointment outcomes from the appointments module</span></div></div></div>
    <p className="aw-demo-note">This report summarizes only local demo records. It does not claim patient throughput, waiting-time or clinical performance from the live database.</p>
  </section>
}

export function AuditLogsPage() {
  const { store } = useAdminStore()
  return <section className="admin-workspace"><PageHeading eyebrow="ADMINISTRATION / GOVERNANCE" title="Audit activity" description="Review administrative actions recorded by this browser demonstration." /><div className="aw-card"><div className="aw-card-title"><div><h2>Activity log</h2><p>{store.audit.length} recorded action{store.audit.length === 1 ? '' : 's'}</p></div></div><div className="aw-table-wrap"><table className="aw-table"><thead><tr><th>Action</th><th>Area</th><th>Details</th><th>Recorded at</th></tr></thead><tbody>{store.audit.map(a => <tr key={a.id}><td><span className="aw-pill is-demo">{a.action}</span></td><td>{a.entity}</td><td>{a.detail}</td><td>{new Date(a.createdAt).toLocaleString()}</td></tr>)}</tbody></table>{store.audit.length === 0 && <div className="aw-empty">No administrative actions recorded yet. Add or edit a staff member or department to create a demo audit entry.</div>}</div></div><p className="aw-demo-note">Production audit logs must be written server-side, protected against tampering and associated with the authenticated user.</p></section>
}
