import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Activity, CalendarDays, ClipboardList, Users, Stethoscope, Building2, FileText, LogOut, Search, Plus, RefreshCw, HeartPulse, BarChart3 } from 'lucide-react';
import './style.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5007/api';
const navigation = [['Overview', Activity], ['Patients', Users], ['Appointments', CalendarDays], ['Doctors', Stethoscope], ['Departments', Building2], ['Records', ClipboardList], ['Prescriptions', FileText], ['Invoices', FileText], ['Reports', BarChart3]];

function App() {
  const [token, setToken] = useState(localStorage.getItem('hospital-token') || '');
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState('Overview');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState('');
  const [show, setShow] = useState(false);
  const [appointmentForm, setAppointmentForm] = useState(false);
  const [createForm, setCreateForm] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [departments, setDepartments] = useState([]);

  async function api(path, options = {}) {
    const response = await fetch(API + path, { ...options, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) } });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || `Request failed (${response.status})`);
    return body;
  }
  async function load(section = tab) {
    if (!token) return;
    setBusy(true); setError('');
    try {
      const path = section === 'Overview' ? '/dashboard' : section === 'Patients' ? `/patients?search=${encodeURIComponent(search)}` : section === 'Appointments' ? '/appointments' : section === 'Doctors' ? '/doctors' : section === 'Departments' ? '/departments' : section === 'Records' ? '/records' : section === 'Prescriptions' ? '/prescriptions' : section === 'Reports' ? '/reports' : '/invoices';
      setData(await api(path));
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  useEffect(() => { if (token) load('Overview'); }, [token]);
  useEffect(() => { if (token) api('/me').then(result => setUser(result.user)).catch(() => logout()); }, [token]);
  useEffect(() => { if (token) load(tab); }, [tab, search]);
  async function login(event) {
    event.preventDefault(); setError('');
    try {
      const result = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email: event.target.email.value, password: event.target.password.value }) });
      localStorage.setItem('hospital-token', result.token); setUser(result.user); setToken(result.token);
    } catch (e) { setError(e.message); }
  }
  function logout() { localStorage.removeItem('hospital-token'); setToken(''); setUser(null); setData(null); }
  async function savePatient(event) {
    event.preventDefault();
    try { const payload = Object.fromEntries(new FormData(event.target)); if (!payload.dateOfBirth) delete payload.dateOfBirth; await api('/patients', { method: 'POST', body: JSON.stringify(payload) }); setShow(false); load(); }
    catch (e) { setError(e.message); }
  }
  async function openAppointment() {
    setError('');
    try {
      const doctorResult = await api('/doctors'); setDoctors(doctorResult.items || []);
      if (user?.role !== 'patient') { const patientResult = await api('/patients?limit=100'); setPatients(patientResult.items || []); }
      setAppointmentForm(true);
    } catch (e) { setError(e.message); }
  }
  async function saveAppointment(event) {
    event.preventDefault(); const form = Object.fromEntries(new FormData(event.target));
    try {
      await api('/appointments', { method: 'POST', body: JSON.stringify({ doctor: form.doctor, ...(form.patient ? { patient: form.patient } : {}), startsAt: new Date(form.startsAt).toISOString(), reason: form.reason }) });
      setAppointmentForm(false); load();
    } catch (e) { setError(e.message); }
  }
  async function openCreateForm(kind) {
    setError('');
    try {
      if (['record', 'prescription', 'invoice', 'doctor'].includes(kind)) { const result = await api('/patients?limit=100').catch(() => ({ items: [] })); setPatients(result.items || []); }
      if (['record', 'prescription', 'doctor'].includes(kind)) { const result = await api('/doctors'); setDoctors(result.items || []); }
      if (kind === 'doctor') setDepartments(await api('/departments'));
      setCreateForm(kind);
    } catch (e) { setError(e.message); }
  }
  async function saveCreateForm(event) {
    event.preventDefault(); const form = Object.fromEntries(new FormData(event.target));
    const configs = {
      department: ['/departments', { name: form.name, description: form.description }],
      record: ['/records', { patient: form.patient, ...(form.doctor ? { doctor: form.doctor } : {}), diagnosis: form.diagnosis, notes: form.notes }],
      prescription: ['/prescriptions', { patient: form.patient, ...(form.doctor ? { doctor: form.doctor } : {}), medicines: [{ name: form.medicine, dosage: form.dosage, frequency: form.frequency, days: Number(form.days) }], instructions: form.instructions }],
      invoice: ['/invoices', { patient: form.patient, amount: Number(form.amount), description: form.description }],
      doctor: ['/doctors', { name: form.name, email: form.email, password: form.password, department: form.department, specialty: form.specialty, licenseId: form.licenseId }]
    };
    try { const [path, body] = configs[createForm]; await api(path, { method: 'POST', body: JSON.stringify(body) }); setCreateForm(''); load(); }
    catch (e) { setError(e.message); }
  }
  async function updateAppointment(id, status) { try { await api(`/appointments/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); load(); } catch (e) { setError(e.message); } }
  async function updateInvoice(id, status) { try { await api(`/invoices/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); load(); } catch (e) { setError(e.message); } }

  if (!token) return <main className="login"><section className="login-brand"><div className="brand"><HeartPulse/> Harbor Health</div><div><span className="eyebrow">CARE OPERATIONS</span><h1>Clear view.<br/>Better care.</h1><p>A calm workspace for the people keeping care moving.</p></div><small>Hospital management console · Synthetic demo data</small></section><form onSubmit={login} className="login-form"><span className="eyebrow">STAFF PORTAL</span><h2>Welcome back</h2><p>Sign in to your workspace</p><label>Email address<input name="email" type="email" placeholder="admin@demo.hospital.test" required/></label><label>Password<input name="password" type="password" required minLength="8"/></label>{error && <div className="alert">{error}</div>}<button className="primary">Sign in</button><div className="demo-note">Demo password is configured in the local server environment.</div></form></main>;

  const rows = Array.isArray(data) ? data : data?.items || [];
  return <div className="shell">
    <aside className="sidebar"><div className="brand"><HeartPulse/> Harbor Health</div><div className="org"><span>WORKSPACE</span><b>Central Clinic</b></div><nav>{navigation.filter(([name]) => user?.role !== 'patient' || !['Patients', 'Reports'].includes(name)).map(([name, Icon]) => <button className={tab === name ? 'active' : ''} onClick={() => setTab(name)} key={name}><Icon size={18}/>{name}</button>)}</nav><div className="side-user"><div className="avatar">{user?.name?.slice(0, 1) || 'H'}</div><div><b>{user?.name || 'Care team'}</b><small>{user?.role || 'Staff'}</small></div><button className="icon-btn" onClick={logout} aria-label="Sign out"><LogOut size={17}/></button></div></aside>
    <main className="main"><header><div><span className="eyebrow">HOSPITAL OPERATIONS</span><h1>{tab}</h1></div><button className="quiet" onClick={() => load()}><RefreshCw size={16}/> Refresh</button></header>
      {error && <div className="alert">{error}</div>}
      {busy ? <div className="loading">Loading workspace…</div> : tab === 'Overview' ? <><div className="welcome"><div><span className="eyebrow">TODAY AT A GLANCE</span><h2>Care, coordinated.</h2><p>Here’s what’s moving across your clinic today.</p></div><div className="welcome-mark"><Activity size={27}/></div></div><div className="stats"><Stat label="Registered patients" value={data?.patients ?? '—'} icon={Users}/><Stat label="Available doctors" value={data?.doctors ?? '—'} icon={Stethoscope}/><Stat label="Appointments today" value={data?.appointmentsToday ?? '—'} icon={CalendarDays}/><Stat label="Unpaid invoices" value={data?.unpaidInvoices ?? '—'} icon={FileText}/></div><section className="panel"><div className="panel-head"><div><span className="eyebrow">SCHEDULE</span><h3>Upcoming appointments</h3></div><button className="quiet" onClick={() => setTab('Appointments')}>View schedule →</button></div><DataTable rows={data?.upcoming || []} kind="appointments" onAppointmentStatus={updateAppointment}/></section></> : tab === 'Reports' ? <ReportsView data={data}/> : <section className="panel"><div className="panel-head"><div><span className="eyebrow">CARE WORKSPACE</span><h3>{tab} directory</h3></div><div className="actions">{tab === 'Patients' && <label className="search"><Search size={16}/><input placeholder="Search records" value={search} onChange={e => setSearch(e.target.value)}/></label>}{tab === 'Patients' && ['admin', 'staff'].includes(user?.role) && <button className="primary small" onClick={() => setShow(true)}><Plus size={16}/> Add patient</button>}{tab === 'Appointments' && <button className="primary small" onClick={openAppointment}><Plus size={16}/> Schedule appointment</button>}{tab === 'Departments' && user?.role === 'admin' && <button className="primary small" onClick={() => openCreateForm('department')}><Plus size={16}/> Add department</button>}{tab === 'Doctors' && user?.role === 'admin' && <button className="primary small" onClick={() => openCreateForm('doctor')}><Plus size={16}/> Add doctor</button>}{tab === 'Records' && ['admin', 'doctor'].includes(user?.role) && <button className="primary small" onClick={() => openCreateForm('record')}><Plus size={16}/> Add record</button>}{tab === 'Prescriptions' && ['admin', 'doctor'].includes(user?.role) && <button className="primary small" onClick={() => openCreateForm('prescription')}><Plus size={16}/> Prescribe</button>}{tab === 'Invoices' && ['admin', 'staff'].includes(user?.role) && <button className="primary small" onClick={() => openCreateForm('invoice')}><Plus size={16}/> Create invoice</button>}</div></div>{tab === 'Invoices' && <div className="hint">Invoice statuses are staff records; no payment provider is connected.</div>}<DataTable rows={rows} kind={tab.toLowerCase()} onAppointmentStatus={['admin', 'staff', 'doctor'].includes(user?.role) ? updateAppointment : undefined} onInvoiceStatus={['admin', 'staff'].includes(user?.role) ? updateInvoice : undefined}/></section>}
      {show && <div className="modal-backdrop" onClick={() => setShow(false)}><form className="modal" onSubmit={savePatient} onClick={e => e.stopPropagation()}><div className="panel-head"><h3>Register synthetic patient</h3><button type="button" className="icon-btn" onClick={() => setShow(false)}>×</button></div><label>Full name<input name="name" required minLength="2"/></label><label>Email<input type="email" name="email" required/></label><label>Temporary password<input type="password" name="password" minLength="10" required/></label><label>Patient code<input name="patientCode" required minLength="3"/></label><label>Phone<input name="phone"/></label><label>Date of birth<input type="date" name="dateOfBirth"/></label><div className="modal-actions"><button type="button" className="quiet" onClick={() => setShow(false)}>Cancel</button><button className="primary">Save patient</button></div></form></div>}
      {appointmentForm && <div className="modal-backdrop" onClick={() => setAppointmentForm(false)}><form className="modal" onSubmit={saveAppointment} onClick={e => e.stopPropagation()}><div className="panel-head"><h3>Schedule appointment</h3><button type="button" className="icon-btn" onClick={() => setAppointmentForm(false)}>×</button></div><label>Doctor<select name="doctor" required>{doctors.map(d => <option key={d._id} value={d._id}>{d.user?.name} · {d.specialty}</option>)}</select></label>{user?.role !== 'patient' && <label>Patient<select name="patient" required>{patients.map(p => <option key={p._id} value={p._id}>{p.user?.name} · {p.patientCode}</option>)}</select></label>}<label>Date and time<input name="startsAt" type="datetime-local" required min={new Date(Date.now() + 60000).toISOString().slice(0, 16)}/></label><label>Reason for visit<input name="reason" required minLength="3" maxLength="500"/></label><div className="modal-actions"><button type="button" className="quiet" onClick={() => setAppointmentForm(false)}>Cancel</button><button className="primary">Book appointment</button></div></form></div>}
      {createForm && <div className="modal-backdrop" onClick={() => setCreateForm('')}><form className="modal" onSubmit={saveCreateForm} onClick={e => e.stopPropagation()}><div className="panel-head"><h3>{createForm === 'department' ? 'Add department' : createForm === 'doctor' ? 'Register doctor' : createForm === 'record' ? 'Add visit record' : createForm === 'prescription' ? 'Create prescription' : 'Create invoice'}</h3><button type="button" className="icon-btn" onClick={() => setCreateForm('')}>×</button></div>
        {createForm === 'department' && <><label>Department name<input name="name" required minLength="2"/></label><label>Description<input name="description"/></label></>}
        {createForm === 'doctor' && <><label>Full name<input name="name" required/></label><label>Email<input name="email" type="email" required/></label><label>Temporary password<input name="password" type="password" minLength="10" required/></label><label>Department<select name="department" required>{departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}</select></label><label>Specialty<input name="specialty" required/></label><label>License ID<input name="licenseId" required/></label></>}
        {['record', 'prescription', 'invoice'].includes(createForm) && <label>Patient<select name="patient" required>{patients.map(p => <option key={p._id} value={p._id}>{p.user?.name} · {p.patientCode}</option>)}</select></label>}
        {['record', 'prescription'].includes(createForm) && user?.role === 'admin' && <label>Doctor<select name="doctor" required>{doctors.map(d => <option key={d._id} value={d._id}>{d.user?.name} · {d.specialty}</option>)}</select></label>}
        {createForm === 'record' && <><label>Diagnosis<input name="diagnosis" required minLength="3"/></label><label>Visit notes<input name="notes"/></label></>}
        {createForm === 'prescription' && <><label>Medicine<input name="medicine" required/></label><label>Dosage<input name="dosage" required/></label><label>Frequency<input name="frequency" required/></label><label>Days<input name="days" type="number" min="1" max="365" required/></label><label>Instructions<input name="instructions"/></label></>}
        {createForm === 'invoice' && <><label>Description<input name="description" required minLength="3"/></label><label>Amount<input name="amount" type="number" min="0" step="0.01" required/></label></>}
        <div className="modal-actions"><button type="button" className="quiet" onClick={() => setCreateForm('')}>Cancel</button><button className="primary">Save</button></div></form></div>}
      </main>
  </div>;
}

function Stat({ label, value, icon: Icon }) { return <div className="stat"><div className="stat-icon"><Icon size={18}/></div><span>{label}</span><b>{value}</b></div>; }
function ReportsView({ data }) {
  const List = ({ title, rows, keyName, valueName }) => <section className="panel"><div className="panel-head"><div><span className="eyebrow">ANALYTICS</span><h3>{title}</h3></div></div>{rows?.length ? rows.map(row => <div className="report-row" key={row._id}><b>{row[keyName]}</b><span>{valueName === 'amount' ? `$${Number(row[valueName]).toFixed(2)} · ${row.count} records` : `${row[valueName]} ${valueName === 'doctorCount' ? 'doctors' : 'appointments'}`}</span></div>) : <div className="empty"><b>No report data</b></div>}</section>;
  return <div className="report-grid"><List title="Appointments by status" rows={data?.appointmentStatuses} keyName="_id" valueName="count"/><List title="Invoice summary" rows={data?.invoiceStatuses} keyName="_id" valueName="amount"/><List title="Monthly appointments" rows={data?.monthlyAppointments} keyName="_id" valueName="count"/><List title="Departments" rows={data?.departments} keyName="name" valueName="doctorCount"/></div>;
}
function DataTable({ rows, kind, onAppointmentStatus, onInvoiceStatus }) {
  if (!rows?.length) return <div className="empty"><div className="empty-icon"><ClipboardList/></div><b>No records to show</b><span>Records will appear here as the care team adds them.</span></div>;
  const columns = kind === 'appointments' ? ['PATIENT','DOCTOR','DATE & TIME','REASON','STATUS'] : kind === 'patients' ? ['PATIENT','CODE','EMAIL','PHONE','REGISTERED'] : kind === 'doctors' ? ['DOCTOR','SPECIALTY','DEPARTMENT','STATUS'] : kind === 'departments' ? ['DEPARTMENT','DESCRIPTION','STATUS'] : kind === 'records' ? ['PATIENT','DIAGNOSIS','VISIT DATE'] : kind === 'prescriptions' ? ['PATIENT','MEDICINES','ISSUED'] : ['PATIENT','DESCRIPTION','AMOUNT','STATUS'];
  return <div className="table-wrap"><table><thead><tr>{columns.map(c => <th key={c}>{c}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={r._id || i}>
    {kind === 'appointments' ? <><td>{r.patient?.user?.name || 'Patient'}</td><td>{r.doctor?.user?.name || 'Doctor'}</td><td>{new Date(r.startsAt).toLocaleString()}</td><td>{r.reason}</td><td>{onAppointmentStatus ? <select value={r.status} onChange={e => onAppointmentStatus(r._id, e.target.value)}>{['scheduled','confirmed','completed','cancelled','no_show'].map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}</select> : <span className="pill">{r.status}</span>}</td></> :
    kind === 'patients' ? <><td>{r.user?.name || 'Patient'}</td><td>{r.patientCode}</td><td>{r.user?.email}</td><td>{r.phone || '—'}</td><td>{new Date(r.createdAt).toLocaleDateString()}</td></> :
    kind === 'doctors' ? <><td>{r.user?.name || 'Doctor'}</td><td>{r.specialty}</td><td>{r.department?.name}</td><td><span className="pill">{r.available ? 'Available' : 'Unavailable'}</span></td></> :
    kind === 'departments' ? <><td>{r.name}</td><td>{r.description || '—'}</td><td><span className="pill">Active</span></td></> :
    kind === 'records' ? <><td>{r.patient?.user?.name}</td><td>{r.diagnosis}</td><td>{new Date(r.visitDate).toLocaleDateString()}</td></> :
    kind === 'prescriptions' ? <><td>{r.patient?.user?.name}</td><td>{r.medicines?.map(m => m.name).join(', ')}</td><td>{new Date(r.issuedAt).toLocaleDateString()}</td></> :
    <><td>{r.patient?.user?.name}</td><td>{r.description}</td><td>${Number(r.amount).toFixed(2)}</td><td>{onInvoiceStatus && r.status === 'unpaid' ? <select defaultValue="" onChange={e => e.target.value && onInvoiceStatus(r._id, e.target.value)}><option value="">Unpaid</option><option value="paid">Mark paid</option><option value="waived">Waive</option></select> : <span className="pill">{r.status}</span>}</td></>}
  </tr>)}</tbody></table></div>;
}
createRoot(document.getElementById('root')).render(<App/>);
