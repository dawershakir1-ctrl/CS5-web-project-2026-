import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { createColumnHelper } from '@tanstack/react-table';
import { api } from '../../api';
import useFetch from '../../hooks/useFetch';
import Badge from '../../components/Badge';
import DataTable from '../../components/DataTable';
import { formatDate } from '../../utils/format';

const col = createColumnHelper();
const ACTIONS = [['shortlisted', 'Shortlist'], ['interview', 'Interview'], ['hired', 'Hire'], ['rejected', 'Reject']];

export default function Applicants() {
  const { id } = useParams();
  const { data, error, reload } = useFetch(() => api.applicants(id), [id]);
  const [selectedId, setSelectedId] = useState(null);
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState('');
  const selected = data?.applicants.find((a) => a.id === selectedId);

  useEffect(() => { document.title = 'Applicants | Hireway'; }, []);
  useEffect(() => { setNote(selected?.employerNote || ''); setMsg(''); }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  const columns = useMemo(() => [
    col.accessor((a) => a.seeker?.name ?? 'Deleted user', { id: 'name', header: 'Applicant', cell: (c) => <><strong>{c.getValue()}</strong><br /><span className="muted small">{c.row.original.seeker?.headline}</span></> }),
    col.accessor((a) => a.seeker?.skills ?? '', { id: 'skills', header: 'Skills' }),
    col.accessor('createdAt', { header: 'Applied', cell: (c) => formatDate(c.getValue()) }),
    col.accessor('status', { header: 'Status', cell: (c) => <Badge status={c.getValue()} /> }),
    col.display({ id: 'review', header: '', cell: (c) => <button className="btn btn-sm btn-outline" data-cy="review-btn" onClick={() => setSelectedId(c.row.original.id)}>Review</button> }),
  ], []);

  const update = async (status) => {
    setMsg('');
    try { await api.setApplicationStatus(selected.id, { status, note }); setMsg('Saved. The applicant has been notified.'); reload(); } catch (e) { setMsg(e.message); }
  };

  return (
    <div className="wrap section">
      <Link className="crumb dark" to="/employer">Back to dashboard</Link>
      <h1 className="page-title">Applicants{data ? `: ${data.job.title}` : ''}</h1>
      {error && <p className="alert" role="alert">{error}</p>}
      <DataTable columns={columns} data={data?.applicants || []} searchPlaceholder="Search applicants..." empty="No applications yet." />

      {selected && (
        <section className="review" aria-label="Application details">
          <h2>{selected.seeker?.name}</h2>
          <p className="muted">{selected.seeker?.email}{selected.seeker?.phone ? `, ${selected.seeker.phone}` : ''}{selected.seeker?.location ? `, ${selected.seeker.location}` : ''}</p>
          {selected.seeker?.resumeUrl && <p><a className="link" href={selected.seeker.resumeUrl} target="_blank" rel="noopener noreferrer">Open resume</a></p>}
          <h3>Cover letter</h3>
          <p className="prewrap">{selected.coverLetter}</p>
          <div className="field"><label htmlFor="note">Private note</label><textarea id="note" className="input" rows="3" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} /></div>
          {selected.status === 'withdrawn'
            ? <p className="muted">The applicant withdrew this application.</p>
            : <div className="actions">{ACTIONS.map(([s, label]) => <button key={s} data-cy={`set-${s}`} className={`btn btn-sm ${selected.status === s ? '' : 'btn-outline'}`} onClick={() => update(s)}>{label}</button>)}</div>}
          {msg && <p className="ok" role="status">{msg}</p>}
        </section>
      )}
    </div>
  );
}
