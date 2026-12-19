import { useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createColumnHelper } from '@tanstack/react-table';
import { api } from '../../api';
import useFetch from '../../hooks/useFetch';
import Badge from '../../components/Badge';
import DataTable from '../../components/DataTable';
import { formatDate } from '../../utils/format';

const col = createColumnHelper();

export default function EmployerDashboard() {
  const location = useLocation();
  const { data: jobs, error, reload } = useFetch(() => api.myJobs(), []);
  useEffect(() => { document.title = 'Employer dashboard | Hireway'; }, []);

  const act = async (fn, confirmText) => {
    if (confirmText && !window.confirm(confirmText)) return;
    try { await fn(); reload(); } catch (e) { alert(e.message); }
  };

  const columns = useMemo(() => [
    col.accessor('title', { header: 'Job', cell: (c) => <Link to={`/jobs/${c.row.original.id}`}><strong>{c.getValue()}</strong></Link> }),
    col.accessor('status', { header: 'Status', cell: (c) => <Badge status={c.getValue()} /> }),
    col.accessor('applicantCount', { header: 'Applicants', cell: (c) => <Link className="link" to={`/employer/jobs/${c.row.original.id}/applicants`}>{c.getValue()} view</Link> }),
    col.accessor((j) => (j.isFeatured ? 'Featured' : '-'), { id: 'featured', header: 'Featured' }),
    col.accessor('createdAt', { header: 'Posted', cell: (c) => formatDate(c.getValue()) }),
    col.display({
      id: 'actions', header: 'Actions',
      cell: (c) => {
        const j = c.row.original;
        return (
          <span className="actions">
            <Link className="link" to={`/employer/jobs/${j.id}/edit`}>Edit</Link>
            {j.status === 'approved' && <Link className="link" to={`/employer/jobs/${j.id}/feature`}>Feature</Link>}
            {['approved', 'pending'].includes(j.status) && <button className="link-btn" onClick={() => act(() => api.closeJob(j.id), 'Close this job? It will no longer accept applications.')}>Close</button>}
            <button className="link-btn danger" onClick={() => act(() => api.deleteJob(j.id), 'Delete this job and all its applications?')}>Delete</button>
          </span>
        );
      },
    }),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], []);

  const count = (s) => (jobs || []).filter((j) => j.status === s).length;
  const applicants = (jobs || []).reduce((n, j) => n + j.applicantCount, 0);

  return (
    <div className="wrap section">
      <div className="section-head"><h1 className="page-title">Employer dashboard</h1><Link className="btn" to="/employer/jobs/new">Post a job</Link></div>
      {location.state?.notice && <p className="ok" role="status">{location.state.notice}</p>}
      {error && <p className="alert" role="alert">{error}</p>}
      <div className="stats">
        <div className="stat"><strong>{count('approved')}</strong><span>Live jobs</span></div>
        <div className="stat"><strong>{count('pending')}</strong><span>Waiting for approval</span></div>
        <div className="stat"><strong>{applicants}</strong><span>Total applicants</span></div>
      </div>
      <DataTable columns={columns} data={jobs || []} searchPlaceholder="Search your jobs..." empty="You have not posted any jobs yet." />
    </div>
  );
}
