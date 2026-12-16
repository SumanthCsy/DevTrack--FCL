import { Navigate, Route, Routes, Link, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard, BriefcaseBusiness, Columns3, CalendarDays, BellRing, Users,
  Building2, BarChart3, FileText, Settings as SettingsIcon, LogOut, Menu, X, Plus,
} from 'lucide-react';
import api from './services/api';
import { useAuth } from './context/AuthContext';

const nav = [
  ['/dashboard', LayoutDashboard, 'Dashboard'],
  ['/applications', BriefcaseBusiness, 'Applications'],
  ['/pipeline', Columns3, 'Pipeline'],
  ['/interviews', CalendarDays, 'Interviews'],
  ['/reminders', BellRing, 'Reminders'],
  ['/recruiters', Users, 'Recruiters'],
  ['/companies', Building2, 'Companies'],
  ['/analytics', BarChart3, 'Analytics'],
  ['/documents', FileText, 'Documents'],
  ['/settings', SettingsIcon, 'Settings'],
];

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Loading DevTrack...</div>;
  return user ? children : <Navigate to="/login" replace />;
}

function AuthPage({ mode }) {
  const { login, register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    setError('');
    try { mode === 'login' ? await login(form) : await register(form); }
    catch (err) { setError(err.response?.data?.message || 'Unable to continue'); }
  }
  return (
    <main className="auth-page">
      <motion.form className="glass auth-card" onSubmit={submit} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
        <div className="brand-mark">DT</div>
        <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p>{mode === 'login' ? 'Continue organizing your job search.' : 'Start tracking every opportunity.'}</p>
        {mode === 'register' && <input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />}
        <input type="email" placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} />
        {error && <div className="error">{error}</div>}
        <button className="primary" type="submit">{mode === 'login' ? 'Sign in' : 'Create account'}</button>
        <Link className="auth-link" to={mode === 'login' ? '/register' : '/login'}>{mode === 'login' ? 'New to DevTrack? Create account' : 'Already have an account? Sign in'}</Link>
      </motion.form>
    </main>
  );
}

function Landing() {
  return (
    <main className="landing">
      <nav className="landing-nav"><div className="brand"><div className="brand-mark">DT</div><strong>DevTrack</strong></div><div><Link to="/login" className="ghost">Sign in</Link><Link to="/register" className="primary">Get started</Link></div></nav>
      <section className="hero">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <span className="eyebrow">YOUR JOB SEARCH, ORGANIZED</span>
          <h1>Turn every opportunity into <em>momentum.</em></h1>
          <p>Track applications, prepare for interviews, manage follow-ups, and see the full picture of your search in one focused workspace.</p>
          <Link to="/register" className="primary hero-button">Start tracking <Plus size={18} /></Link>
        </motion.div>
        <motion.div className="hero-preview glass" initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="preview-head"><span /><span /><span /></div>
          {['Applied', 'Interview', 'Selected'].map((status, i) => <div className="preview-row" key={status}><div className="preview-icon">{i + 1}</div><div><b>{['Northstar Labs', 'Cloudline', 'Vertex Systems'][i]}</b><small>{status}</small></div><span className={`status ${status.toLowerCase()}`}>{status}</span></div>)}
        </motion.div>
      </section>
    </main>
  );
}

function Layout({ children }) {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand"><div className="brand-mark">DT</div><strong>DevTrack</strong><button className="mobile-close" onClick={() => setOpen(false)}><X /></button></div>
        <nav>{nav.map(([path, Icon, label]) => <Link key={path} to={path} onClick={() => setOpen(false)} className={location.pathname === path ? 'active' : ''}><Icon size={18} /><span>{label}</span></Link>)}</nav>
        <button className="logout" onClick={logout}><LogOut size={18} /><span>Log out</span></button>
      </aside>
      {open && <button className="sidebar-backdrop" onClick={() => setOpen(false)} aria-label="Close navigation" />}
      <main className="main">
        <header className="topbar"><button className="menu" onClick={() => setOpen(true)}><Menu /></button><div><p>Workspace</p><strong>{location.pathname === '/dashboard' ? 'Overview' : location.pathname.slice(1).replace('-', ' ')}</strong></div><div className="avatar">{user?.name?.charAt(0)?.toUpperCase()}</div></header>
        <AnimatePresence mode="wait"><motion.section key={location.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .18 }}>{children}</motion.section></AnimatePresence>
      </main>
    </div>
  );
}

function PageHeader({ title, subtitle, action }) {
  return <div className="page-header"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action}</div>;
}

function Dashboard() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/dashboard/stats').then(({ data }) => setData(data)).catch(() => setData(null)); }, []);
  if (!data) return <div className="empty glass">Loading dashboard...</div>;
  const statusData = Object.entries(data.counts).map(([name, value]) => ({ name, value })).filter((item) => item.value);
  const cards = [
    ['Total applications', data.total],
    ['Applied', data.counts.Applied],
    ['In interviews', data.counts.Interview],
    ['Selected', data.counts.Selected],
  ];
  return (
    <div>
      <PageHeader title="Good to see you" subtitle="Here is the latest view of your job search." action={<Link className="primary" to="/applications"><Plus size={17} /> New application</Link>} />
      <div className="stat-grid">{cards.map(([label, value], i) => <motion.div className="glass stat-card" key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .06 }}><span>{label}</span><strong>{value || 0}</strong></motion.div>)}</div>
      <div className="dashboard-grid">
        <div className="glass chart-card"><h2>Application status</h2><div className="status-bars">{statusData.map((item) => <div key={item.name}><div><span>{item.name}</span><b>{item.value}</b></div><i><em style={{ width: `${Math.max(8, item.value / Math.max(data.total, 1) * 100)}%` }} /></i></div>)}</div></div>
        <div className="glass chart-card"><h2>Monthly activity</h2>{data.monthly.length ? <div className="month-list">{data.monthly.map((item) => <div key={item.month}><span>{item.month}</span><b>{item.count}</b></div>)}</div> : <div className="empty-inline">No application activity yet.</div>}</div>
      </div>
      <div className="dashboard-grid">
        <div className="glass list-card"><h2>Recent applications</h2>{data.recentApplications.length ? data.recentApplications.map((item) => <div className="list-row" key={item._id}><div className="company-dot">{item.company.charAt(0)}</div><div><b>{item.company}</b><small>{item.jobTitle}</small></div><span className={`status ${item.status.toLowerCase()}`}>{item.status}</span></div>) : <div className="empty-inline">No applications yet.</div>}</div>
        <div className="glass list-card"><h2>Upcoming interviews</h2>{data.interviews.length ? data.interviews.map((item) => <div className="list-row" key={item._id}><CalendarDaysIcon date={item.interviewDate} /><div><b>{item.applicationId?.company || 'Interview'}</b><small>{item.round}</small></div></div>) : <div className="empty-inline">No interviews scheduled.</div>}</div>
      </div>
    </div>
  );
}

function CalendarDaysIcon({ date }) {
  const value = new Date(date);
  return <div className="date-chip"><small>{value.toLocaleString('en', { month: 'short' })}</small><b>{value.getDate()}</b></div>;
}

function Applications() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ company: '', jobTitle: '', location: '', workMode: 'Remote', employmentType: 'Full-time', status: 'Saved', appliedDate: new Date().toISOString().slice(0, 10), notes: '', jobUrl: '' });

  async function load() {
    const { data } = await api.get('/applications', { params: { search, status } });
    setItems(data.applications);
  }
  useEffect(() => { load(); }, [search, status]);

  async function save(event) {
    event.preventDefault();
    try {
      if (editing) await api.put(`/applications/${editing}`, form);
      else await api.post('/applications', form);
      setEditing(null);
      setForm({ company: '', jobTitle: '', location: '', workMode: 'Remote', employmentType: 'Full-time', status: 'Saved', appliedDate: new Date().toISOString().slice(0, 10), notes: '', jobUrl: '' });
      load();
    } catch (err) { alert(err.response?.data?.message || 'Could not save application'); }
  }

  function edit(item) {
    setEditing(item._id);
    setForm({ company: item.company, jobTitle: item.jobTitle, location: item.location || '', workMode: item.workMode || 'Remote', employmentType: item.employmentType || 'Full-time', status: item.status, appliedDate: item.appliedDate?.slice(0, 10) || '', notes: item.notes || '', jobUrl: item.jobUrl || '' });
  }

  async function remove(id) {
    if (window.confirm('Delete this application?')) { await api.delete(`/applications/${id}`); load(); }
  }

  async function updateStatus(id, value) { await api.patch(`/applications/${id}/status`, { status: value }); load(); }

  return (
    <div>
      <PageHeader title="Applications" subtitle="Every opportunity, from saved to selected." action={<button className="primary" onClick={() => setEditing('new')}><Plus size={17} /> Add application</button>} />
      <div className="toolbar glass"><input placeholder="Search company, role, or location" value={search} onChange={(e) => setSearch(e.target.value)} /><select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{['Saved','Applied','Assessment','Interview','Selected','Rejected','Withdrawn'].map((s) => <option key={s}>{s}</option>)}</select></div>
      {editing && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><motion.form className="glass modal" onSubmit={save} initial={{ scale: .96, y: 12 }} animate={{ scale: 1, y: 0 }}><div className="modal-head"><h2>{editing === 'new' ? 'Add application' : 'Edit application'}</h2><button type="button" onClick={() => setEditing(null)}><X /></button></div><div className="form-grid"><input placeholder="Company name" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} required /><input placeholder="Job title" value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} required /><input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /><input type="url" placeholder="Job URL" value={form.jobUrl} onChange={(e) => setForm({ ...form, jobUrl: e.target.value })} /><select value={form.workMode} onChange={(e) => setForm({ ...form, workMode: e.target.value })}><option>Remote</option><option>Hybrid</option><option>On-site</option></select><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>{['Saved','Applied','Assessment','Interview','Selected','Rejected','Withdrawn'].map((s) => <option key={s}>{s}</option>)}</select><input type="date" value={form.appliedDate} onChange={(e) => setForm({ ...form, appliedDate: e.target.value })} /><textarea placeholder="Personal notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div><div className="modal-actions"><button type="button" className="ghost" onClick={() => setEditing(null)}>Cancel</button><button className="primary" type="submit">Save application</button></div></motion.form></motion.div>}
      <div className="application-list">{items.map((item) => <motion.article className="glass application-card" key={item._id} layout><div className="company-dot">{item.company.charAt(0)}</div><div className="application-main"><h3>{item.jobTitle}</h3><p>{item.company} · {item.location || 'Location not set'}</p></div><select className={`status-select ${item.status.toLowerCase()}`} value={item.status} onChange={(e) => updateStatus(item._id, e.target.value)}>{['Saved','Applied','Assessment','Interview','Selected','Rejected','Withdrawn'].map((s) => <option key={s}>{s}</option>)}</select><button className="icon-button" onClick={() => edit(item)}>Edit</button><button className="icon-button danger" onClick={() => remove(item._id)}>Delete</button></motion.article>)}</div>
      {!items.length && <div className="empty glass"><BriefcaseBusiness size={28} /><h2>No applications found</h2><p>Add an opportunity or adjust your filters.</p></div>}
    </div>
  );
}

function Pipeline() {
  const [items, setItems] = useState([]);
  useEffect(() => { api.get('/applications?limit=50').then(({ data }) => setItems(data.applications)).catch(() => {}); }, []);
  const statuses = ['Saved', 'Applied', 'Assessment', 'Interview', 'Selected', 'Rejected'];
  async function move(id, status) {
    await api.patch(`/applications/${id}/status`, { status });
    setItems((current) => current.map((item) => item._id === id ? { ...item, status } : item));
  }
  return (
    <div>
      <PageHeader title="Application pipeline" subtitle="A quick view of every stage." />
      <div className="kanban">{statuses.map((status) => <div className="kanban-column" key={status}><div className="kanban-title"><b>{status}</b><span>{items.filter((item) => item.status === status).length}</span></div>{items.filter((item) => item.status === status).map((item) => <motion.article className="glass kanban-card" key={item._id} layout><h3>{item.company}</h3><p>{item.jobTitle}</p><select value={item.status} onChange={(e) => move(item._id, e.target.value)}>{statuses.map((s) => <option key={s}>{s}</option>)}</select></motion.article>)}</div>)}</div>
    </div>
  );
}

function ResourcePage({ title, subtitle, endpoint, fields }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({});
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  async function load() {
    const { data } = await api.get(`/${endpoint}`);
    setItems(data.items);
  }
  useEffect(() => { load(); }, [endpoint]);

  async function save(event) {
    event.preventDefault();
    if (editing) await api.put(`/${endpoint}/${editing}`, form);
    else await api.post(`/${endpoint}`, form);
    setOpen(false);
    setEditing(null);
    setForm({});
    load();
  }

  function edit(item) {
    setEditing(item._id);
    setForm(item);
    setOpen(true);
  }

  async function remove(id) {
    if (window.confirm('Delete this record?')) { await api.delete(`/${endpoint}/${id}`); load(); }
  }

  return (
    <div>
      <PageHeader title={title} subtitle={subtitle} action={<button className="primary" onClick={() => { setEditing(null); setForm({}); setOpen(true); }}><Plus size={17} /> Add new</button>} />
      {open && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><motion.form className="glass modal" onSubmit={save} initial={{ scale: .96 }} animate={{ scale: 1 }}><div className="modal-head"><h2>{editing ? 'Edit record' : `Add ${title}`}</h2><button type="button" onClick={() => setOpen(false)}><X /></button></div><div className="form-grid">{fields.map((field) => field.type === 'textarea' ? <textarea key={field.name} placeholder={field.label} value={form[field.name] || ''} onChange={(e) => setForm({ ...form, [field.name]: e.target.value })} /> : <input key={field.name} type={field.type || 'text'} placeholder={field.label} value={form[field.name] || ''} onChange={(e) => setForm({ ...form, [field.name]: e.target.value })} required={field.required} />)}</div><div className="modal-actions"><button type="button" className="ghost" onClick={() => setOpen(false)}>Cancel</button><button className="primary">Save</button></div></motion.form></motion.div>}
      <div className="resource-grid">{items.map((item) => <motion.article className="glass resource-card" key={item._id} layout><h3>{item.name || item.title || item.round}</h3><p>{item.company || item.applicationId || item.description || item.email || 'No details'}</p><div>{item.status && <span className="status">{item.status}</span>}<button className="icon-button" onClick={() => edit(item)}>Edit</button><button className="icon-button danger" onClick={() => remove(item._id)}>Delete</button></div></motion.article>)}</div>
      {!items.length && <div className="empty glass"><h2>Nothing here yet</h2><p>Add your first record to get organized.</p></div>}
    </div>
  );
}

function Interviews() {
  return <ResourcePage title="Interviews" subtitle="Prepare for, complete, and learn from every interview." endpoint="interviews" fields={[
    { name: 'round', label: 'Interview round', required: true },
    { name: 'interviewType', label: 'Interview type' },
    { name: 'interviewDate', label: 'Interview date', type: 'datetime-local', required: true },
    { name: 'meetingLink', label: 'Meeting link', type: 'url' },
    { name: 'interviewer', label: 'Interviewer' },
    { name: 'preparationNotes', label: 'Preparation notes', type: 'textarea' },
  ]} />;
}

function Reminders() {
  return <ResourcePage title="Reminders" subtitle="Keep every follow-up on time." endpoint="reminders" fields={[
    { name: 'title', label: 'Reminder title', required: true },
    { name: 'reminderDate', label: 'Reminder date', type: 'datetime-local', required: true },
    { name: 'description', label: 'Description', type: 'textarea' },
  ]} />;
}

function Recruiters() {
  return <ResourcePage title="Recruiters" subtitle="Stay connected with the people behind opportunities." endpoint="recruiters" fields={[
    { name: 'name', label: 'Full name', required: true },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'phone', label: 'Phone' },
    { name: 'company', label: 'Company' },
    { name: 'linkedinUrl', label: 'LinkedIn URL', type: 'url' },
    { name: 'notes', label: 'Notes', type: 'textarea' },
  ]} />;
}

function Companies() {
  return <ResourcePage title="Companies" subtitle="Research and organize the organizations you target." endpoint="companies" fields={[
    { name: 'name', label: 'Company name', required: true },
    { name: 'website', label: 'Website', type: 'url' },
    { name: 'industry', label: 'Industry' },
    { name: 'location', label: 'Location' },
    { name: 'notes', label: 'Research notes', type: 'textarea' },
  ]} />;
}

function Analytics() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/dashboard/stats').then(({ data }) => setData(data)); }, []);
  if (!data) return <div className="empty glass">Loading analytics...</div>;
  const selected = data.counts.Selected || 0;
  const interview = data.counts.Interview || 0;
  const selectedRate = data.total ? Math.round(selected / data.total * 100) : 0;
  const interviewRate = data.total ? Math.round(interview / data.total * 100) : 0;
  return <div><PageHeader title="Analytics" subtitle="Understand the conversion of your job search." /><div className="stat-grid"><div className="glass stat-card"><span>Selection rate</span><strong>{selectedRate}%</strong></div><div className="glass stat-card"><span>Interview rate</span><strong>{interviewRate}%</strong></div><div className="glass stat-card"><span>Total applications</span><strong>{data.total}</strong></div><div className="glass stat-card"><span>Interview-stage</span><strong>{interview}</strong></div></div><div className="glass chart-card"><h2>Monthly applications</h2><div className="month-list">{data.monthly.map((item) => <div key={item.month}><span>{item.month}</span><b>{item.count}</b></div>)}</div></div></div>;
}

function Documents() {
  return <div><PageHeader title="Resume and documents" subtitle="Upload and associate documents with applications." /><div className="glass empty"><FileText size={32} /><h2>Cloudinary integration ready</h2><p>Configure the Cloudinary environment values, then add upload controls to this workspace.</p></div></div>;
}

function Settings() {
  const { user, setUser, logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [message, setMessage] = useState('');
  async function save(event) {
    event.preventDefault();
    const { data } = await api.put('/auth/profile', { name });
    setUser(data.user);
    setMessage('Profile updated');
  }
  async function deleteAccount() {
    if (window.confirm('Delete your account and all DevTrack data?')) {
      await api.delete('/auth/account');
      logout();
    }
  }
  return <div><PageHeader title="Settings" subtitle="Manage your profile and account." /><form className="glass settings-card" onSubmit={save}><h2>Profile</h2><label>Name<input value={name} onChange={(e) => setName(e.target.value)} required /></label><label>Email<input value={user?.email || ''} disabled /></label>{message && <div className="success">{message}</div>}<button className="primary">Save profile</button></form><div className="glass danger-card"><h2>Danger zone</h2><p>Permanently delete your account and associated records.</p><button className="danger-button" onClick={deleteAccount}>Delete account</button></div></div>;
}

function NotFound() {
  return <div className="empty glass"><h1>404</h1><p>That page could not be found.</p><Link className="primary" to="/dashboard">Back to dashboard</Link></div>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      {[['/dashboard', Dashboard], ['/applications', Applications], ['/pipeline', Pipeline], ['/interviews', Interviews], ['/reminders', Reminders], ['/recruiters', Recruiters], ['/companies', Companies], ['/analytics', Analytics], ['/documents', Documents], ['/settings', Settings]].map(([path, Page]) => (
        <Route key={path} path={path} element={<Protected><Layout><Page /></Layout></Protected>} />
      ))}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
