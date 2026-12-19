import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { createColumnHelper } from '@tanstack/react-table';
import { api } from '../../api';
import useFetch from '../../hooks/useFetch';
import Badge from '../../components/Badge';
import DataTable from '../../components/DataTable';
import { formatDate } from '../../utils/format';

const col = createColumnHelper();
const TABS = ['', 'pending', 'approved', 'rejected', 'closed'];

export default function AdminJobs() {
  const [status, setStatus] = useState('pending');
  const { data, error, reload } = useFetch(() => api.adminJobs({ status }), [status]);
  useEffect(() => { document.title = 'Moderate jobs | Hireway'; }, []);

  const run = async (fn) => { try { await fn(); reload(); } catch (e) { alert(e.message); } };

  const columns = useMemo(() => [
    col.accessor('title', { header: 'Job', cell: (c) => <Link to={`/jobs/${c.row.original.id}`}><strong>{c.getValue()}</strong></Link> }),
    col.accessor((j) => j.company?.name ?? '', { id: 'company', header: 'Company' }),
    col.accessor((j) => j.category?.name ?? '', { id: 'category', header: 'Category' }),
    col.accessor('status', { header: 'Status', cell: (c) => <Badge status={c.getValue()} /> }),
    col.accessor('createdAt', { header: 'Posted', cell: (c) => formatDate(c.getValue()) }),
    col.display({
      id: 'actions', header: 'Actions',
      cell: (c) => {
        const j = c.row.original;
        return (
          <span className="actions">
            {j.status !== 'approved' && j.status !== 'closed' && <button className="btn btn-sm" data-cy={`approve-${j.id}`} onClick={() => run(() => api.moderateJob(j.id, { status: 'approved' }))}>Approve</button>}
            {j.status !== 'rejected' && j.status !== 'closed' && <button className="btn btn-sm btn-outline" onClick={() => {
              const reason = window.prompt('Reason for rejecting (optional, shown to the employer):', '');
              if (reason !== null) run(() => api.moderateJob(j.id, { status: 'rejected', reason: reason || '' }));
            }}>Reject</button>}
            <button className="link-btn danger" onClick={() => window.confirm('Delete this job permanently?') && run(() => api.adminDeleteJob(j.id))}>Delete</button>
          </span>
        );
      },
    }),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [status]);

  return (
    <>
      <h1 className="admin-title">Jobs</h1>
      <div className="tabs" role="group" aria-label="Filter by status">
        {TABS.map((t) => <button key={t || 'all'} className={`tab ${status === t ? 'on' : ''}`} aria-pressed={status === t} onClick={() => setStatus(t)}>{t ? t[0].toUpperCase() + t.slice(1) : 'All'}</button>)}
      </div>
      {error && <p className="alert" role="alert">{error}</p>}
      <DataTable columns={columns} data={data || []} searchPlaceholder="Search jobs or companies..." empty="No jobs in this view." />
    </>
  );
}
