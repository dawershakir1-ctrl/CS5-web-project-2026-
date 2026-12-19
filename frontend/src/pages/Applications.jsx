import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import useFetch from '../hooks/useFetch';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import { formatDate } from '../utils/format';

const FLOW = ['applied', 'shortlisted', 'interview', 'hired'];

function Tracker({ status }) {
  if (status === 'rejected' || status === 'withdrawn') return null;
  const at = FLOW.indexOf(status);
  return (
    <ol className="tracker" aria-label="Progress">
      {FLOW.map((s, i) => <li key={s} className={i <= at ? 'done' : ''}>{s}</li>)}
    </ol>
  );
}

export default function Applications() {
  const { data, error, reload } = useFetch(() => api.myApplications(), []);
  useEffect(() => { document.title = 'My applications | Hireway'; }, []);

  const withdraw = async (id) => {
    if (!window.confirm('Withdraw this application?')) return;
    try { await api.withdraw(id); reload(); } catch (e) { alert(e.message); }
  };

  return (
    <div className="wrap section">
      <h1 className="page-title">My applications</h1>
      {error && <p className="alert" role="alert">{error}</p>}
      {data && data.length === 0 && <div className="empty"><h3>No applications yet</h3><p>Find a role you like and send your first application.</p><Link className="btn" to="/jobs">Search jobs</Link></div>}
      <div className="job-list">
        {(data || []).map((a) => (
          <article key={a.id} className="job-card">
            <Avatar name={a.job.company?.name} />
            <div className="job-main">
              <h3><Link to={`/jobs/${a.jobId}`}>{a.job.title}</Link></h3>
              <p className="company">{a.job.company?.name}</p>
              <p className="meta"><span>Applied {formatDate(a.createdAt)}</span><span>Updated {formatDate(a.updatedAt)}</span></p>
              <Tracker status={a.status} />
              {a.employerNote && <p className="note">Employer note: {a.employerNote}</p>}
            </div>
            <div className="job-actions">
              <Badge status={a.status} />
              {!['withdrawn', 'hired', 'rejected'].includes(a.status) && <button className="link-btn" onClick={() => withdraw(a.id)}>Withdraw</button>}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
