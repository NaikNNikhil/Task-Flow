import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CalendarDays, Check, CheckCheck, ChevronDown, CircleHelp, CircleUserRound, ClipboardList, Clock3, Command, LayoutGrid, ListTodo, LockKeyhole, LogOut, Menu, MoreHorizontal, Pencil, Plus, Search, Sparkles, Target, Trash2, X } from 'lucide-react';
import { api } from './api.js';

const STATUSES = ['Pending', 'In Progress', 'Completed'];
const tokenStore = { get: () => localStorage.getItem('taskflow-token'), set: (value) => localStorage.setItem('taskflow-token', value), clear: () => localStorage.removeItem('taskflow-token') };

function App() {
  const [auth, setAuth] = useState(() => ({ token: tokenStore.get(), user: null, loading: Boolean(tokenStore.get()) }));
  useEffect(() => {
    if (!auth.token) return;
    api('/auth/me', { token: auth.token }).then(({ data }) => setAuth((old) => ({ ...old, user: data.user, loading: false }))).catch(() => { tokenStore.clear(); setAuth({ token: null, user: null, loading: false }); });
  }, []);
  const finishAuth = (data) => { tokenStore.set(data.token); setAuth({ token: data.token, user: data.user, loading: false }); };
  const logout = () => { tokenStore.clear(); setAuth({ token: null, user: null, loading: false }); };
  if (auth.loading) return <div className="loading-screen"><div className="brand-mark">t</div><span>Getting things ready…</span></div>;
  return <Routes>
    <Route path="/login" element={auth.token ? <Navigate to="/" replace /> : <AuthPage mode="login" onAuth={finishAuth} />} />
    <Route path="/register" element={auth.token ? <Navigate to="/" replace /> : <AuthPage mode="register" onAuth={finishAuth} />} />
    <Route path="/*" element={auth.token && auth.user ? <Dashboard auth={auth} onLogout={logout} /> : <Navigate to="/login" replace />} />
  </Routes>;
}

function Brand({ light = false }) { return <Link to="/" className={`brand ${light ? 'brand-light' : ''}`}><span className="brand-mark">t</span><span>taskflow<span className="brand-dot">.</span></span></Link>; }

function AuthPage({ mode, onAuth }) {
  const registering = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try { const result = await api(`/auth/${registering ? 'register' : 'login'}`, { method: 'POST', body: form }); onAuth(result.data); navigate('/'); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <main className="auth-layout">
    <section className="auth-story">
      <div className="story-top"><Brand light /><span className="story-tag"><Sparkles size={14} /> A calmer way to get things done</span></div>
      <div className="story-content">
        <div className="story-kicker"><span /> YOUR DAY, IN GOOD HANDS</div>
        <h1>Make room for<br /><em>what matters.</em></h1>
        <p>A little more clarity. A lot less mental clutter. Keep your tasks moving, one thoughtful step at a time.</p>
        <div className="preview-card">
          <div className="preview-head"><div><small>MONDAY, OCTOBER 14</small><strong>Your focus today</strong></div><span className="preview-count">03 <small>tasks</small></span></div>
          <div className="preview-task"><span className="mini-check done"><Check size={13} /></span><span className="preview-text crossed">Review the project brief<small>Work · Completed</small></span><span className="tiny-priority">LOW</span></div>
          <div className="preview-task"><span className="mini-check"></span><span className="preview-text">Prepare launch notes<small>Work · 10:30 AM</small></span><span className="tiny-priority high">HIGH</span></div>
          <div className="preview-task"><span className="mini-check"></span><span className="preview-text">Take a proper lunch break<small>Personal · 12:30 PM</small></span><span className="tiny-priority">LOW</span></div>
          <div className="preview-progress"><span /><span>YOU’RE ON A ROLL</span><span>1 OF 3</span></div>
        </div>
      </div>
      <div className="story-foot"><span>✳ &nbsp; A little progress adds up.</span><span>01 / 01</span></div>
    </section>
    <section className="auth-panel">
      <div className="mobile-brand"><Brand /></div>
      <div className="auth-box">
        <div className="auth-icon"><Command size={18} /></div>
        <div className="eyebrow">{registering ? 'A FRESH START' : 'GOOD TO HAVE YOU BACK'}</div>
        <h2>{registering ? 'Create your account' : 'Welcome back'}</h2>
        <p className="auth-subtitle">{registering ? 'Set up your space and make today count.' : 'Sign in to pick up right where you left off.'}</p>
        <form onSubmit={submit} className="auth-form">
          {registering && <label>Your name<div className="input-wrap"><CircleUserRound size={17} /><input autoComplete="name" placeholder="e.g. Alex Morgan" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required minLength={2} maxLength={60} /></div></label>}
          <label>Email address<div className="input-wrap"><span className="input-at">@</span><input type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div></label>
          <label>Password<div className="input-wrap"><LockKeyhole size={16} /><input type="password" autoComplete={registering ? 'new-password' : 'current-password'} placeholder={registering ? 'At least 8 characters' : 'Enter your password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={registering ? 8 : undefined} /></div></label>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="button button-primary auth-submit" disabled={busy}>{busy ? 'One moment…' : registering ? 'Create my account' : 'Sign in'} <ArrowRight size={17} /></button>
        </form>
        <div className="auth-switch">{registering ? 'Already have an account?' : 'New to TaskFlow?'} <Link to={registering ? '/login' : '/register'}>{registering ? 'Sign in' : 'Create an account'} <ArrowUpRight size={14} /></Link></div>
        <div className="auth-note"><LockKeyhole size={13} /> Your tasks are private and only visible to you.</div>
      </div>
      <div className="panel-footer"><span>© 2025 TaskFlow</span><span><CircleHelp size={14} /> A little progress, every day.</span></div>
    </section>
  </main>;
}

function Dashboard({ auth, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All tasks');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');
  const [mobileNav, setMobileNav] = useState(false);
  const [error, setError] = useState('');
  const searchInput = useRef(null);
  const loadTasks = async () => {
    try { const result = await api('/tasks', { token: auth.token }); setTasks(result.data.tasks); setError(''); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadTasks(); }, []);
  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInput.current?.focus();
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);
  const counts = useMemo(() => ({ total: tasks.length, pending: tasks.filter((task) => task.status === 'Pending').length, progress: tasks.filter((task) => task.status === 'In Progress').length, completed: tasks.filter((task) => task.status === 'Completed').length }), [tasks]);
  const visibleTasks = useMemo(() => tasks.filter((task) => (filter === 'All tasks' || task.status === filter) && task.title.toLowerCase().includes(search.toLowerCase())), [tasks, filter, search]);
  async function saveTask(data) {
    const isEdit = Boolean(modal?.task);
    const result = await api(isEdit ? `/tasks/${modal.task._id}` : '/tasks', { method: isEdit ? 'PATCH' : 'POST', body: data, token: auth.token });
    setTasks((old) => isEdit ? old.map((task) => task._id === result.data.task._id ? result.data.task : task) : [result.data.task, ...old]);
    setModal(null); setNotice(isEdit ? 'Your changes are saved.' : 'A new task is on your list.'); setTimeout(() => setNotice(''), 3000);
  }
  async function changeStatus(task, status) {
    try { const result = await api(`/tasks/${task._id}`, { method: 'PATCH', body: { status }, token: auth.token }); setTasks((old) => old.map((item) => item._id === task._id ? result.data.task : item)); }
    catch (err) { setError(err.message); }
  }
  async function deleteTask(task) {
    if (!window.confirm(`Delete “${task.title}”? This can’t be undone.`)) return;
    try { await api(`/tasks/${task._id}`, { method: 'DELETE', token: auth.token }); setTasks((old) => old.filter((item) => item._id !== task._id)); setNotice('Task removed.'); setTimeout(() => setNotice(''), 3000); }
    catch (err) { setError(err.message); }
  }
  const greeting = getGreeting();
  return <div className="dashboard-shell">
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <div className="side-brand"><Brand /><button className="icon-button close-nav" onClick={() => setMobileNav(false)} aria-label="Close menu"><X size={19} /></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <button className="workspace-switch"><span className="workspace-avatar">{auth.user.name.charAt(0).toUpperCase()}</span><span className="workspace-name">Personal space<small>{auth.user.name}</small></span><ChevronDown size={15} /></button>
      <div className="nav-label">MENU</div>
      <button className="nav-item active"><LayoutGrid size={17} /> Overview <span className="nav-count">{counts.total}</span></button>
      <button className="nav-item" onClick={() => setFilter('All tasks')}><ListTodo size={17} /> My tasks</button>
      <div className="nav-label nav-label-spaced">STATUS</div>
      <button className={`nav-item ${filter === 'Pending' ? 'selected' : ''}`} onClick={() => setFilter(filter === 'Pending' ? 'All tasks' : 'Pending')}><span className="status-dot pending-dot" /> To do <span className="nav-count">{counts.pending}</span></button>
      <button className={`nav-item ${filter === 'In Progress' ? 'selected' : ''}`} onClick={() => setFilter(filter === 'In Progress' ? 'All tasks' : 'In Progress')}><span className="status-dot progress-dot" /> In progress <span className="nav-count">{counts.progress}</span></button>
      <button className={`nav-item ${filter === 'Completed' ? 'selected' : ''}`} onClick={() => setFilter(filter === 'Completed' ? 'All tasks' : 'Completed')}><span className="status-dot completed-dot" /> Completed <span className="nav-count">{counts.completed}</span></button>
      <div className="side-spacer" />
      <div className="side-quote"><div className="quote-spark">✳</div><p>Small steps every day lead to big things.</p><span>KEEP GOING</span><div className="quote-decoration">✳</div></div>
      <button className="profile-row" onClick={onLogout}><span className="profile-avatar">{auth.user.name.charAt(0).toUpperCase()}</span><span className="profile-name">{auth.user.name}<small>Personal account</small></span><LogOut size={16} /></button>
    </aside>
    {mobileNav && <button className="nav-backdrop" onClick={() => setMobileNav(false)} aria-label="Close navigation" />}
    <main className="main-area">
      <header className="topbar"><button className="icon-button menu-toggle" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={20} /></button><div className="breadcrumb">Workspace <span>/</span> <strong>Overview</strong></div><div className="topbar-right"><span className="today-label"><CalendarDays size={15} /> {new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())}</span><span className="top-divider" /><span className="top-user-avatar">{auth.user.name.charAt(0).toUpperCase()}</span></div></header>
      <div className="dashboard-content">
        <div className="welcome-row"><div><div className="eyebrow">YOUR PERSONAL OVERVIEW</div><h1>{greeting}, {auth.user.name.split(' ')[0]} <span className="wave">✳</span></h1><p>Here’s what your day is shaping up to look like.</p></div><button className="button button-primary add-task" onClick={() => setModal({ task: null })}><Plus size={17} /> New task</button></div>
        {notice && <div className="toast"><Check size={16} /> {notice}</div>}
        {error && <div className="toast toast-error">{error}<button onClick={() => setError('')}><X size={14} /></button></div>}
        <section className="stats-grid">
          <StatCard title="All tasks" value={counts.total} detail="Your personal workload" icon={<ClipboardList size={19} />} accent="lavender" />
          <StatCard title="To do" value={counts.pending} detail="Ready when you are" icon={<Clock3 size={19} />} accent="peach" />
          <StatCard title="In progress" value={counts.progress} detail="Things are moving" icon={<Target size={19} />} accent="blue" />
          <StatCard title="Completed" value={counts.completed} detail={counts.total ? `${Math.round((counts.completed / counts.total) * 100)}% of your tasks` : 'Every finish counts'} icon={<CheckCheck size={19} />} accent="mint" />
        </section>
        <section className="task-section">
          <div className="section-heading"><div><div className="eyebrow">YOUR WORKSPACE</div><h2>My tasks <span className="heading-count">{visibleTasks.length}</span></h2></div><button className="button button-soft new-task-inline" onClick={() => setModal({ task: null })}><Plus size={15} /> Add task</button></div>
          <div className="task-toolbar"><div className="filter-tabs">{['All tasks', ...STATUSES].map((label) => <button key={label} className={filter === label ? 'filter-tab active' : 'filter-tab'} onClick={() => setFilter(label)}>{label}{filter === label && <span>{label === 'All tasks' ? counts.total : tasks.filter((t) => t.status === label).length}</span>}</button>)}</div><label className="search-box"><Search size={16} /><input ref={searchInput} placeholder="Search tasks…" value={search} onChange={(e) => setSearch(e.target.value)} /><kbd>Ctrl K</kbd></label></div>
          {loading ? <div className="list-loading"><span className="spinner" /> Gathering your tasks…</div> : visibleTasks.length ? <div className="task-list">{visibleTasks.map((task) => <TaskRow key={task._id} task={task} onStatus={changeStatus} onEdit={() => setModal({ task })} onDelete={() => deleteTask(task)} />)}</div> : <div className="empty-state"><div className="empty-art"><span className="empty-star">✳</span><span className="empty-circle"><ClipboardList size={27} /></span><span className="empty-spark">✦</span></div><h3>{search ? 'No tasks found' : filter === 'All tasks' ? 'A clean slate' : `Nothing ${filter.toLowerCase()} right now`}</h3><p>{search ? 'Try another search to find what you’re looking for.' : 'Every good day starts somewhere. Add a task to get the ball rolling.'}</p>{!search && <button className="button button-primary" onClick={() => setModal({ task: null })}><Plus size={16} /> Create your first task</button>}</div>}
          <div className="list-footer"><span>Showing {visibleTasks.length} of {tasks.length} tasks</span><span><span className="footer-green-dot" /> All changes saved</span></div>
        </section>
        <footer className="dashboard-footer"><span>Made for your focus. <b>✳</b></span><span>One thing at a time.</span></footer>
      </div>
    </main>
    {modal && <TaskModal task={modal.task} onClose={() => setModal(null)} onSave={saveTask} />}
  </div>;
}

function getGreeting() { const hour = new Date().getHours(); return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'; }
function StatCard({ title, value, detail, icon, accent }) { return <article className="stat-card"><div className="stat-top"><span>{title}</span><span className={`stat-icon ${accent}`}>{icon}</span></div><div className="stat-value">{value.toString().padStart(2, '0')}</div><div className="stat-detail"><span className={`detail-dot ${accent}`} />{detail}</div></article>; }

function TaskRow({ task, onStatus, onEdit, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const completed = task.status === 'Completed';
  const due = task.dueDate ? new Date(task.dueDate) : null;
  return <article className={`task-row ${completed ? 'task-complete' : ''}`}>
    <button className={`task-check ${completed ? 'checked' : ''}`} onClick={() => onStatus(task, completed ? 'Pending' : 'Completed')} aria-label={completed ? 'Mark as pending' : 'Mark as complete'}>{completed && <Check size={14} />}</button>
    <div className="task-main"><div className="task-title-line"><h3>{task.title}</h3>{task.priority === 'High' && <span className="priority-pill priority-high">High priority</span>}</div>{task.description && <p className="task-description">{task.description}</p>}<div className="task-meta"><span className={`status-pill status-${task.status.toLowerCase().replace(' ', '-')}`}><span />{task.status}</span>{due && <span className="due-label"><CalendarDays size={13} /> {due.toLocaleDateString('en', { month: 'short', day: 'numeric' })}</span>}{task.priority !== 'High' && <span className={`priority-pill priority-${task.priority.toLowerCase()}`}>{task.priority} priority</span>}</div></div>
    <div className="task-actions"><select aria-label="Change task status" value={task.status} onChange={(e) => onStatus(task, e.target.value)}><option>Pending</option><option>In Progress</option><option>Completed</option></select><button className="icon-button more-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Task options"><MoreHorizontal size={20} /></button>{menuOpen && <div className="task-menu"><button onClick={onEdit}><Pencil size={14} /> Edit task</button><button className="delete-action" onClick={onDelete}><Trash2 size={14} /> Delete task</button></div>}</div>
  </article>;
}

function TaskModal({ task, onClose, onSave }) {
  const [form, setForm] = useState({ title: task?.title || '', description: task?.description || '', priority: task?.priority || 'Medium', status: task?.status || 'Pending', dueDate: task?.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : '' });
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(event) { event.preventDefault(); setBusy(true); setError(''); try { await onSave({ ...form, dueDate: form.dueDate || null }); } catch (err) { setError(err.message); } finally { setBusy(false); } }
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-heading"><div><div className="eyebrow">{task ? 'MAKE IT JUST RIGHT' : 'ADD TO YOUR LIST'}</div><h2 id="modal-title">{task ? 'Edit task' : 'Create a task'}</h2><p>{task ? 'A small update can make all the difference.' : 'Capture it here so you can focus on what’s next.'}</p></div><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button></div><form onSubmit={submit} className="task-form"><label>Task title <span className="required-mark">*</span><input autoFocus maxLength={120} required placeholder="What needs to get done?" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label><label>Description <span className="optional-label">OPTIONAL</span><textarea maxLength={2000} rows={3} placeholder="Add a few details to help you later…" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label><div className="form-two"><label>Priority<select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}><option>Low</option><option>Medium</option><option>High</option></select></label><label>Due date <span className="optional-label">OPTIONAL</span><input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></label></div>{task && <label>Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label>}{error && <div className="form-error">{error}</div>}<div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : task ? 'Save changes' : <><Plus size={16} /> Create task</>}</button></div></form></section></div>;
}

export default App;
