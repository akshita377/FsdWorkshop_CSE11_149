import React, { useEffect, useMemo, useState } from 'react';
import { LayoutDashboard, Users, Building2, CalendarCheck, CalendarDays, Wallet, Search, Bell, ChevronDown, Plus, ArrowUpRight, Clock3, CheckCircle2, LogOut, Menu, X, MoreHorizontal, BriefcaseBusiness, Sparkles, TrendingUp, Filter, Eye, EyeOff } from 'lucide-react';

const API = '/api';
const money = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(n || 0));
const date = d => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
function App() {
  const [token, setToken] = useState(localStorage.getItem('hrms_token') || '');
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('hrms_user') || 'null'));
  const [page, setPage] = useState('Overview');
  const [data, setData] = useState({ employees: [], departments: [], attendance: [], leaves: [], payroll: [], dashboard: {} });
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState('');
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [login, setLogin] = useState({ email: 'admin@hrms.com', password: 'Admin@123' });
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({});
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const request = async (path, options = {}) => {
    const res = await fetch(API + path, { ...options, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) } });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.message || 'Request failed');
    return body;
  };
  const notify = msg => { setToast(msg); setTimeout(() => setToast(''), 3000); };
  const load = async () => {
    try {
      const [dashboard, employees, departments, attendance, leaves] = await Promise.all([
        request('/dashboard'), request('/employees'), request('/departments'), request('/attendance'), request('/leaves')
      ]);
      let payroll = [];
      if (['Admin', 'HR'].includes(user?.role)) payroll = await request('/payroll');
      setData({ dashboard, employees, departments, attendance, leaves, payroll });
    } catch (e) { notify(e.message); }
  };
  useEffect(() => { if (token && user) load(); }, [token]);
  const logout = () => { localStorage.removeItem('hrms_token'); localStorage.removeItem('hrms_user'); setToken(''); setUser(null); };
  const signIn = async e => {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const result = await fetch(API + '/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(login) }).then(async r => { const b = await r.json(); if (!r.ok) throw new Error(b.message); return b; });
      localStorage.setItem('hrms_token', result.token); localStorage.setItem('hrms_user', JSON.stringify(result.user)); setToken(result.token); setUser(result.user);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const save = async e => {
    e.preventDefault(); setBusy(true);
    try {
      if (modal === 'employee') await request(editing ? `/employees/${editing._id}` : '/employees', { method: editing ? 'PUT' : 'POST', body: JSON.stringify(form) });
      if (modal === 'department') await request('/departments', { method: 'POST', body: JSON.stringify(form) });
      if (modal === 'leave') await request('/leaves', { method: 'POST', body: JSON.stringify(form) });
      if (modal === 'payroll') await request('/payroll', { method: 'POST', body: JSON.stringify(form) });
      setModal(''); setEditing(null); setForm({}); await load(); notify('Changes saved successfully.');
    } catch (e) { notify(e.message); } finally { setBusy(false); }
  };
  const checkAction = async action => {
    try { await request(`/attendance/${action}`, { method: 'POST' }); await load(); notify(action === 'checkin' ? 'You are checked in.' : 'You are checked out.'); }
    catch (e) { notify(e.message); }
  };
  const leaveStatus = async (id, status) => {
    try { await request(`/leaves/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); await load(); notify(`Leave ${status.toLowerCase()}.`); }
    catch (e) { notify(e.message); }
  };
  const removeEmployee = async id => {
    if (!confirm('Delete this employee record?')) return;
    try { await request(`/employees/${id}`, { method: 'DELETE' }); await load(); notify('Employee deleted.'); } catch (e) { notify(e.message); }
  };
  const nav = [
    { name: 'Overview', icon: LayoutDashboard, group: 'WORKSPACE' },
    { name: 'Employees', icon: Users }, { name: 'Departments', icon: Building2 },
    { name: 'Attendance', icon: CalendarCheck }, { name: 'Leave', icon: CalendarDays },
    { name: 'Payroll', icon: Wallet, group: 'MANAGEMENT' }
  ];
  const filteredEmployees = useMemo(() => data.employees.filter(e => [e.name, e.email, e.employeeId, e.designation].join(' ').toLowerCase().includes(query.toLowerCase())), [data.employees, query]);
  const openModal = (type, row = null) => { setEditing(row); setForm(row ? { ...row, department: row.department?._id || row.department || '' } : {}); setModal(type); };
  if (!token || !user) return <div className="login-screen"><div className="login-art"><div className="brand"><span className="brand-mark">P</span> peopleOS</div><div className="art-copy"><span className="eyebrow">PEOPLE FIRST. ALWAYS.</span><h1>Build a workplace where people thrive.</h1><p>One thoughtful space to manage your people, culture and growth.</p><div className="art-card"><div className="avatar-stack"><i>AS</i><i>MK</i><i>RV</i><i>+8</i></div><div><b>Good teams make great things.</b><small>Your people operations, beautifully connected.</small></div><Sparkles size={22}/></div></div><div className="art-foot">HRMS WORKSPACE <span>✳</span> MADE FOR PEOPLE</div></div><div className="login-panel"><form className="login-form" onSubmit={signIn}><div className="mobile-brand"><span className="brand-mark">P</span> peopleOS</div><span className="eyebrow">WELCOME BACK</span><h2>Sign in to your workspace</h2><p className="muted">Enter your details to access your HR dashboard.</p><label>Email address</label><input type="email" value={login.email} onChange={e=>setLogin({...login,email:e.target.value})} required/><label>Password</label><div className="password-field"><input type={showPass?'text':'password'} value={login.password} onChange={e=>setLogin({...login,password:e.target.value})} required/><button type="button" onClick={()=>setShowPass(!showPass)}>{showPass?<EyeOff size={17}/>:<Eye size={17}/>}</button></div>{error&&<div className="error">{error}</div>}<button className="primary full" disabled={busy}>{busy?'Signing in…':'Sign in'} <ArrowUpRight size={17}/></button><div className="demo-note"><b>Demo access</b><span>admin@hrms.com</span><span>Admin@123</span></div><small className="login-bottom">Secure access · Powered by MERN stack</small></form></div></div>;

  const title = page === 'Overview' ? 'Good morning' : page;
  const subtitle = page === 'Overview' ? 'Here’s what’s happening across your people today.' : `Manage your ${page.toLowerCase()} information and activity.`;
  const statCards = [
    { label: 'Total employees', value: data.dashboard.employees || 0, icon: Users, tint: 'violet', foot: 'Across all departments' },
    { label: 'Departments', value: data.dashboard.departments || 0, icon: Building2, tint: 'blue', foot: 'Teams in your workspace' },
    { label: 'Present today', value: data.dashboard.presentToday || 0, icon: CalendarCheck, tint: 'green', foot: 'Attendance check-ins' },
    { label: 'Pending requests', value: data.dashboard.pendingLeaves || 0, icon: Clock3, tint: 'orange', foot: 'Leave approvals needed' }
  ];
  const Table = ({ headers, children }) => <div className="table-wrap"><table><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>;
  const employeeTable = <Table headers={['EMPLOYEE','DEPARTMENT','DESIGNATION','JOINING DATE','STATUS','']} >{filteredEmployees.map(e=><tr key={e._id}><td><div className="person"><span className="avatar">{e.name?.split(' ').map(x=>x[0]).slice(0,2).join('')}</span><span><b>{e.name}</b><small>{e.email}</small></span></div></td><td>{e.department?.name || '—'}</td><td>{e.designation}</td><td>{date(e.joiningDate)}</td><td><span className={`status ${e.status==='Active'?'success':'neutral'}`}>{e.status}</span></td><td><button className="icon-btn" title="Edit" onClick={()=>openModal('employee',e)}><MoreHorizontal size={18}/></button>{user.role==='Admin'&&<button className="icon-btn danger-text" title="Delete" onClick={()=>removeEmployee(e._id)}>×</button>}</td></tr>)}</Table>;
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen?'open':''}`}><div className="brand"><span className="brand-mark">P</span> peopleOS</div><div className="workspace"><div className="workspace-icon">N</div><div><b>Northstar Studio</b><small>Workspace</small></div><ChevronDown size={15}/></div><div className="nav-label">WORKSPACE</div>{nav.map(item=><React.Fragment key={item.name}>{item.group==='MANAGEMENT'&&<div className="nav-label second">MANAGEMENT</div>}<button className={`nav-item ${page===item.name?'active':''}`} onClick={()=>{setPage(item.name);setMobileOpen(false)}}><item.icon size={18}/>{item.name}{item.name==='Leave'&&data.dashboard.pendingLeaves>0&&<span className="nav-count">{data.dashboard.pendingLeaves}</span>}</button></React.Fragment>)}<div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><Sparkles size={17}/></div><b>Need a hand?</b><p>Visit our help centre for quick answers.</p><button onClick={()=>notify('Help centre: refer to the project README for setup guidance.')}>Get support <ArrowUpRight size={14}/></button></div><div className="profile"><span className="avatar dark">{user.name?.split(' ').map(x=>x[0]).slice(0,2).join('')}</span><div><b>{user.name}</b><small>{user.role}</small></div><button className="icon-btn" onClick={logout} title="Log out"><LogOut size={17}/></button></div></div></aside>
    {mobileOpen&&<div className="scrim" onClick={()=>setMobileOpen(false)}></div>}
    <main className="main"><header className="topbar"><button className="mobile-menu icon-btn" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <b>{page}</b></div><div className="top-actions"><div className="today-pill">{new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}</div><button className="notification icon-btn" onClick={()=>setPage('Leave')}><Bell size={18}/><i/></button><span className="avatar">{user.name?.split(' ').map(x=>x[0]).slice(0,2).join('')}</span></div></header>
      <div className="content"><div className="page-heading"><div><span className="eyebrow">{page==='Overview'?'YOUR WORKSPACE':'PEOPLE OPERATIONS'}</span><h1>{title}{page==='Overview'&&<span className="wave"> ✦</span>}</h1><p>{subtitle}</p></div><div className="heading-actions">{page==='Overview'&&<button className="outline" onClick={()=>setPage('Employees')}>View directory <ArrowUpRight size={16}/></button>}{['Employees','Departments','Payroll'].includes(page)&&['Admin','HR'].includes(user.role)&&<button className="primary" onClick={()=>openModal(page==='Employees'?'employee':page==='Departments'?'department':'payroll')}><Plus size={17}/> Add {page==='Employees'?'employee':page==='Departments'?'department':'payroll'}</button>}</div></div>
      {page==='Overview'&&<><div className="stats">{statCards.map(s=><div className="stat-card" key={s.label}><div className="stat-top"><span>{s.label}</span><i className={s.tint}><s.icon size={18}/></i></div><strong>{s.value}</strong><small>{s.foot}</small></div>)}</div><div className="overview-grid"><section className="panel wide"><div className="panel-head"><div><h3>Recent employees</h3><p>Your latest additions to the team</p></div><button className="text-btn" onClick={()=>setPage('Employees')}>View all <ArrowUpRight size={15}/></button></div>{data.employees.length? <div className="compact-list">{data.employees.slice(0,5).map(e=><div className="compact-row" key={e._id}><div className="person"><span className="avatar">{e.name.split(' ').map(x=>x[0]).slice(0,2).join('')}</span><span><b>{e.name}</b><small>{e.designation}</small></span></div><span className="department-tag">{e.department?.name||'Unassigned'}</span><span className="status success">{e.status}</span></div>)}</div>:<Empty text="No employees yet. Add your first team member."/>}</section><section className="panel"><div className="panel-head"><div><h3>Quick actions</h3><p>Common things, one click away</p></div></div><div className="quick-actions"><button onClick={()=>openModal('employee')}><span className="quick-icon lavender"><Users size={18}/></span><span><b>Add employee</b><small>Create a team profile</small></span><ArrowUpRight size={16}/></button><button onClick={()=>checkAction('checkin')}><span className="quick-icon mint"><CalendarCheck size={18}/></span><span><b>Check in</b><small>Start your workday</small></span><ArrowUpRight size={16}/></button><button onClick={()=>openModal('leave')}><span className="quick-icon peach"><CalendarDays size={18}/></span><span><b>Apply for leave</b><small>Send a leave request</small></span><ArrowUpRight size={16}/></button></div></section></div><section className="panel attendance-panel"><div className="panel-head"><div><h3>Attendance snapshot</h3><p>Latest attendance activity</p></div><button className="text-btn" onClick={()=>setPage('Attendance')}>See attendance <ArrowUpRight size={15}/></button></div>{data.attendance.length?<Table headers={['EMPLOYEE','DATE','CHECK IN','CHECK OUT','HOURS','STATUS']}>{data.attendance.slice(0,5).map(a=><tr key={a._id}><td>{a.employee?.name||'—'}</td><td>{date(a.date)}</td><td>{a.checkIn?new Date(a.checkIn).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):'—'}</td><td>{a.checkOut?new Date(a.checkOut).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):'—'}</td><td>{a.hours||'—'}</td><td><span className="status success">{a.status}</span></td></tr>)}</Table>:<Empty text="Attendance records will appear here after employees check in."/>}</section></>}
      {page==='Employees'&&<section className="panel"><div className="panel-head"><div><h3>All employees <span className="count">{data.employees.length}</span></h3><p>Directory of everyone in your organisation</p></div><div className="search-box"><Search size={16}/><input placeholder="Search employees..." value={query} onChange={e=>setQuery(e.target.value)}/></div></div>{filteredEmployees.length?employeeTable:<Empty text="No matching employees found."/>}</section>}
      {page==='Departments'&&<section className="panel"><div className="panel-head"><div><h3>Departments <span className="count">{data.departments.length}</span></h3><p>Teams and their people</p></div></div><div className="department-grid">{data.departments.map((d,i)=><div className="department-card" key={d._id}><div className={`dept-symbol dept-${i%4}`}><Building2/></div><h3>{d.name}</h3><p>{d.description||'Department team'}</p><div className="dept-foot"><span>{data.employees.filter(e=>e.department?._id===d._id).length} team members</span><span>{d.manager||'Manager not assigned'}</span></div></div>)}</div>{!data.departments.length&&<Empty text="Create your first department."/>}</section>}
      {page==='Attendance'&&<section className="panel"><div className="panel-head"><div><h3>Attendance records</h3><p>Daily check-in and check-out history</p></div><div className="inline-actions"><button className="outline" onClick={()=>checkAction('checkin')}><CheckCircle2 size={16}/> Check in</button><button className="primary" onClick={()=>checkAction('checkout')}><Clock3 size={16}/> Check out</button></div></div><Table headers={['EMPLOYEE','DATE','CHECK IN','CHECK OUT','WORKING HOURS','STATUS']}>{data.attendance.map(a=><tr key={a._id}><td>{a.employee?.name||'—'}</td><td>{date(a.date)}</td><td>{a.checkIn?new Date(a.checkIn).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):'—'}</td><td>{a.checkOut?new Date(a.checkOut).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):'—'}</td><td>{a.hours||'—'}</td><td><span className="status success">{a.status}</span></td></tr>)}</Table>{!data.attendance.length&&<Empty text="No attendance records yet. Use Check in to begin."/>}</section>}
      {page==='Leave'&&<section className="panel"><div className="panel-head"><div><h3>Leave requests <span className="count">{data.leaves.length}</span></h3><p>Review and manage time-off requests</p></div><button className="primary" onClick={()=>openModal('leave')}><Plus size={16}/> Apply for leave</button></div><Table headers={['EMPLOYEE','LEAVE TYPE','DATES','DAYS','REASON','STATUS',...(user.role==='Admin'||user.role==='HR'?['ACTION']:[])]}>{data.leaves.map(l=><tr key={l._id}><td>{l.employee?.name||'You'}</td><td>{l.type}</td><td>{date(l.fromDate)} – {date(l.toDate)}</td><td>{l.days}</td><td>{l.reason||'—'}</td><td><span className={`status ${l.status==='Approved'?'success':l.status==='Rejected'?'danger':'warning'}`}>{l.status}</span></td>{['Admin','HR'].includes(user.role)&&<td>{l.status==='Pending'?<div className="inline-actions"><button className="approve" onClick={()=>leaveStatus(l._id,'Approved')}>Approve</button><button className="reject" onClick={()=>leaveStatus(l._id,'Rejected')}>Reject</button></div>:'—'}</td>}</tr>)}</Table>{!data.leaves.length&&<Empty text="No leave requests yet."/>}</section>}
      {page==='Payroll'&&<section className="panel"><div className="panel-head"><div><h3>Payroll overview</h3><p>Salary records and monthly payouts</p></div></div>{['Admin','HR'].includes(user.role)?<Table headers={['EMPLOYEE','PAY PERIOD','BASIC','ALLOWANCES','DEDUCTIONS','NET SALARY','STATUS']}>{data.payroll.map(p=><tr key={p._id}><td>{p.employee?.name||'—'}</td><td>{p.month}</td><td>{money(p.basic)}</td><td>{money(p.allowances)}</td><td>{money(p.deductions)}</td><td><b>{money(p.netSalary)}</b></td><td><span className="status success">{p.status}</span></td></tr>)}</Table>:<Empty text="Payroll details are available to HR and Admin users."/>}{!data.payroll.length&&['Admin','HR'].includes(user.role)&&<Empty text="No payroll records yet. Generate your first payroll entry."/>}</section>}
      <footer className="footer">© 2026 peopleOS <span>Thoughtful people management, made simple.</span></footer>
      </div></main>
    {modal&&<div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setModal('')}><form className="modal" onSubmit={save}><div className="modal-head"><div><span className="eyebrow">WORKSPACE</span><h2>{editing?'Update': 'Add'} {modal}</h2></div><button type="button" className="icon-btn" onClick={()=>setModal('')}><X/></button></div>
      {modal==='employee'&&<><Field label="Employee ID" value={form.employeeId} onChange={v=>setForm({...form,employeeId:v})} required/><Field label="Full name" value={form.name} onChange={v=>setForm({...form,name:v})} required/><Field label="Email address" type="email" value={form.email} onChange={v=>setForm({...form,email:v})} required/><Field label="Phone" value={form.phone} onChange={v=>setForm({...form,phone:v})}/><Field label="Designation" value={form.designation} onChange={v=>setForm({...form,designation:v})}/><label>Department<select value={form.department||''} onChange={e=>setForm({...form,department:e.target.value})}><option value="">Select department</option>{data.departments.map(d=><option key={d._id} value={d._id}>{d.name}</option>)}</select></label><Field label="Monthly salary (₹)" type="number" value={form.salary} onChange={v=>setForm({...form,salary:Number(v)})}/><label>Status<select value={form.status||'Active'} onChange={e=>setForm({...form,status:e.target.value})}><option>Active</option><option>Inactive</option></select></label></>}
      {modal==='department'&&<><Field label="Department name" value={form.name} onChange={v=>setForm({...form,name:v})} required/><Field label="Description" value={form.description} onChange={v=>setForm({...form,description:v})}/><Field label="Manager name" value={form.manager} onChange={v=>setForm({...form,manager:v})}/></>}
      {modal==='leave'&&<><label>Leave type<select required value={form.type||'Casual'} onChange={e=>setForm({...form,type:e.target.value})}><option>Casual</option><option>Sick</option><option>Earned</option></select></label><Field label="From date" type="date" value={form.fromDate} onChange={v=>setForm({...form,fromDate:v})} required/><Field label="To date" type="date" value={form.toDate} onChange={v=>setForm({...form,toDate:v})} required/><label>Reason<textarea value={form.reason||''} onChange={e=>setForm({...form,reason:e.target.value})} rows="3"/></label></>}
      {modal==='payroll'&&<><label>Employee<select required value={form.employee||''} onChange={e=>setForm({...form,employee:e.target.value})}><option value="">Select employee</option>{data.employees.map(e=><option key={e._id} value={e._id}>{e.name} ({e.employeeId})</option>)}</select></label><Field label="Month (e.g. Dec 2026)" value={form.month} onChange={v=>setForm({...form,month:v})} required/><Field label="Basic salary (₹)" type="number" value={form.basic} onChange={v=>setForm({...form,basic:Number(v)})} required/><Field label="Allowances (₹)" type="number" value={form.allowances||0} onChange={v=>setForm({...form,allowances:Number(v)})}/><Field label="Deductions (₹)" type="number" value={form.deductions||0} onChange={v=>setForm({...form,deductions:Number(v)})}/><div className="calculated">Estimated net salary <b>{money(Number(form.basic||0)+Number(form.allowances||0)-Number(form.deductions||0))}</b></div></>}
      <div className="modal-actions"><button type="button" className="outline" onClick={()=>setModal('')}>Cancel</button><button className="primary" disabled={busy}>{busy?'Saving…':'Save changes'}</button></div></form></div>}
    {toast&&<div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
  </div>;
}
function Field({label,value,onChange,type='text',required=false}) { return <label>{label}<input type={type} value={value??''} onChange={e=>onChange(e.target.value)} required={required}/></label>; }
function Empty({text}) { return <div className="empty"><span>✳</span><b>Nothing to see here yet</b><p>{text}</p></div>; }
export default App;
