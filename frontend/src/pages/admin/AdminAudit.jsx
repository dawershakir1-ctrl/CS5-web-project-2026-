import { useEffect, useMemo } from 'react';
import { createColumnHelper } from '@tanstack/react-table';
import { api } from '../../api';
import useFetch from '../../hooks/useFetch';
import DataTable from '../../components/DataTable';

const col = createColumnHelper();

export default function AdminAudit() {
  const { data, error } = useFetch(() => api.audit(), []);
  useEffect(() => { document.title = 'Audit log | Hireway'; }, []);

  const columns = useMemo(() => [
    col.accessor('createdAt', { header: 'When', cell: (c) => new Date(c.getValue()).toLocaleString('en-GB') }),
    col.accessor('adminName', { header: 'Admin' }),
    col.accessor('action', { header: 'Action', cell: (c) => <code>{c.getValue()}</code> }),
    col.accessor((l) => `${l.targetType}${l.targetId ? ` #${l.targetId}` : ''}`, { id: 'target', header: 'Target' }),
    col.accessor('details', { header: 'Details', cell: (c) => c.getValue() || '-' }),
  ], []);

  return (
    <>
      <h1 className="admin-title">Audit log</h1>
      <p className="muted">Every admin action is recorded here. The newest entries come first.</p>
      {error && <p className="alert" role="alert">{error}</p>}
      <DataTable columns={columns} data={data || []} pageSize={10} searchPlaceholder="Search the log..." />
    </>
  );
}
