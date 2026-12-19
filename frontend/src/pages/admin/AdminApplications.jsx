import { useEffect, useMemo, useState } from 'react';
import { createColumnHelper } from '@tanstack/react-table';
import { api, downloadFile } from '../../api';
import useFetch from '../../hooks/useFetch';
import Badge from '../../components/Badge';
import DataTable from '../../components/DataTable';
import { formatDate } from '../../utils/format';

const col = createColumnHelper();

export default function AdminApplications() {
  const { data, error } = useFetch(() => api.adminApplications(), []);
  const [msg, setMsg] = useState('');
  useEffect(() => { document.title = 'Applications | Hireway'; }, []);

  const columns = useMemo(() => [
    col.accessor('id', { header: 'ID' }),
    col.accessor('applicantName', { header: 'Applicant' }),
    col.accessor('jobTitle', { header: 'Job' }),
    col.accessor('company', { header: 'Company' }),
    col.accessor('status', { header: 'Status', cell: (c) => <Badge status={c.getValue()} /> }),
    col.accessor('createdAt', { header: 'Applied', cell: (c) => formatDate(c.getValue()) }),
  ], []);

  const exportCsv = async () => { setMsg(''); try { await downloadFile('/admin/applications.csv', 'applications.csv'); } catch (e) { setMsg(e.message); } };

  return (
    <>
      <h1 className="admin-title">Applications</h1>
      {(error || msg) && <p className="alert" role="alert">{error || msg}</p>}
      <DataTable columns={columns} data={data || []} searchPlaceholder="Search applications..." toolbar={<button className="btn btn-sm" onClick={exportCsv}>Export CSV</button>} />
    </>
  );
}
