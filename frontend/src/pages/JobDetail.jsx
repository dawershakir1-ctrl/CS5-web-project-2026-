import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { api } from '../api';
import useFetch from '../hooks/useFetch';
import Avatar from '../components/Avatar';
import Badge from '../components/Badge';
import { Icon } from '../components/Icons';
import SaveJobButton from '../components/SaveJobButton';
import { TYPE_LABEL, formatDate, formatSalary } from '../utils/format';

function ApplyBox({ job }) {
  const user = useSelector((s) => s.auth.user);
  const location = useLocation();
  const isSeeker = user?.role === 'seeker';
  const { data: mine, reload } = useFetch(() => (isSeeker ? api.myApplications() : Promise.resolve([])), [isSeeker]);
  const [cover, setCover] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const existing = (mine || []).find((a) => a.jobId === job.id);

  if (job.status !== 'approved') return <div className="side-card"><p className="muted">Applications open once an admin approves this job.</p></div>;
  if (!user) return <div className="side-card"><h3>Interested?</h3><p>Sign in or create a free account to apply.</p><Link className="btn" to="/login" state={{ from: location }}>Sign in to apply</Link></div>;
  if (!isSeeker) return <div className="side-card"><p className="muted">Only job seeker accounts can apply.</p></div>;
  if (existing) return <div className="side-card" data-cy="applied"><h3>You applied</h3><p>Status: <Badge status={existing.status} /></p><Link className="link" to="/applications">Track your applications</Link></div>;

  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try { await api.apply(job.id, cover); reload(); } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <form className="side-card" onSubmit={submit}>
      <h3>Apply for this job</h3>
      {error && <p className="alert" role="alert">{error}</p>}
      <div className="field">
        <label htmlFor="cover">Cover letter</label>
        <textarea id="cover" data-cy="cover" className="input" rows="6" required minLength={20} maxLength={3000} placeholder="Tell the employer why you are a great fit." value={cover} onChange={(e) => setCover(e.target.value)} />
      </div>
      <button className="btn" data-cy="apply-btn" disabled={busy}>{busy ? 'Sending...' : 'Submit application'}</button>
    </form>
  );
}

export default function JobDetail() {
  const { id } = useParams();
  const user = useSelector((s) => s.auth.user);
  const { data: job, error, loading } = useFetch(() => api.job(id), [id, user?.id]);

  useEffect(() => { if (job) document.title = `${job.title} at ${job.company?.name} | Hireway`; }, [job]);

  if (error) return <div className="wrap section"><p className="alert" role="alert">{error}</p><Link className="link" to="/jobs">Back to search</Link></div>;
  if (loading || !job) return <div className="wrap section"><p className="muted" role="status">Loading...</p></div>;

  return (
    <>
      <div className="job-head">
        <div className="wrap">
          <Link className="crumb" to="/jobs">Back to search</Link>
          <div className="job-head-row">
            <Avatar name={job.company?.name} size={64} />
            <div>
              <h1>{job.title}</h1>
              <p className="company">{job.company?.name}</p>
              <p className="meta">
                <span><Icon name="pin" />{job.location}</span><span><Icon name="briefcase" />{TYPE_LABEL[job.type]}</span>
                <span><Icon name="money" />{formatSalary(job)}</span><span><Icon name="clock" />Posted {formatDate(job.createdAt)}</span>
              </p>
            </div>
            <SaveJobButton jobId={job.id} />
          </div>
        </div>
      </div>
      <div className="wrap section detail-layout">
        <article>
          {job.status !== 'approved' && <p className="alert warn" role="status">This job is <Badge status={job.status} /> and is only visible to you.</p>}
          {job.isFeatured && <span className="ribbon static">Featured</span>}
          <h2>About the role</h2>
          <p className="prewrap">{job.description}</p>
          <dl className="facts">
            <div><dt>Category</dt><dd>{job.category?.name}</dd></div>
            <div><dt>Job type</dt><dd>{TYPE_LABEL[job.type]}</dd></div>
            {job.deadline && <div><dt>Apply by</dt><dd>{formatDate(job.deadline)}</dd></div>}
          </dl>
          {job.company?.about && (<><h2>About {job.company.name}</h2><p className="prewrap">{job.company.about}</p>
            {job.company.website && <p><a className="link" href={job.company.website} target="_blank" rel="noopener noreferrer">Visit company website</a></p>}</>)}
        </article>
        <aside><ApplyBox job={job} /></aside>
      </div>
    </>
  );
}
