import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import useFetch from '../../hooks/useFetch';
import Badge from '../../components/Badge';

function Bars({ rows }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="bars">
      {rows.map((r) => (
        <li key={r.label}><span>{r.label}</span><div className="bar"><i style={{ width: `${(r.value / max) * 100}%` }} /></div><b>{r.value}</b></li>
      ))}
    </ul>
  );
}

export default function AdminOverview() {
  const { data: s, error, reload } = useFetch(() => api.stats(), []);
  const { data: pending, reload: reloadPending } = useFetch(() => api.adminJobs({ status: 'pending' }), []);
  useEffect(() => { document.title = 'Admin overview | Hireway'; }, []);

  const moderate = async (id, status) => {
    try { await api.moderateJob(id, { status }); reload(); reloadPending(); } catch (e) { alert(e.message); }
  };
  if (error) return <p className="alert" role="alert">{error}</p>;
  if (!s) return <p className="muted" role="status">Loading...</p>;

  return (
    <>
      <h1 className="admin-title">Overview</h1>
      <div className="stats">
        <div className="stat"><strong>{s.users.total}</strong><span>Users ({s.users.seeker} seekers, {s.users.employer} employers)</span></div>
        <div className="stat"><strong>{s.jobs.approved}</strong><span>Live jobs</span></div>
        <Link to="/admin/jobs" className={`stat ${s.jobs.pending ? 'alert-tile' : ''}`}><strong>{s.jobs.pending}</strong><span>Jobs waiting for review</span></Link>
        <Link to="/admin/applications" className="stat"><strong>{s.applications.total}</strong><span>Applications</span></Link>
      </div>

      <div className="charts">
        <section className="panel-card"><h3>Applications by status</h3>
          <Bars rows={['applied', 'shortlisted', 'interview', 'hired', 'rejected', 'withdrawn'].map((k) => ({ label: k, value: s.applications[k] }))} /></section>
        <section className="panel-card"><h3>Jobs by category</h3>
          <Bars rows={s.byCategory.map((c) => ({ label: c.name, value: c.count }))} /></section>
        <section className="panel-card"><h3>Jobs by status</h3>
          <Bars rows={['approved', 'pending', 'rejected', 'closed'].map((k) => ({ label: k, value: s.jobs[k] }))} /></section>
      </div>

      <h2>Waiting for review</h2>
      {pending && pending.length === 0 && <p className="muted">Nothing to review. Nice work.</p>}
      <ul className="rows">
        {(pending || []).slice(0, 5).map((j) => (
          <li key={j.id}>
            <div><Link to={`/jobs/${j.id}`}><strong>{j.title}</strong></Link><br /><span className="muted">{j.company?.name}, {j.location}</span></div>
            <span className="actions"><Badge status="pending" /><button className="btn btn-sm" onClick={() => moderate(j.id, 'approved')}>Approve</button><button className="btn btn-sm btn-outline" onClick={() => moderate(j.id, 'rejected')}>Reject</button></span>
          </li>
        ))}
      </ul>
    </>
  );
}
