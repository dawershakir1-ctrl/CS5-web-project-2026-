import { useEffect, useMemo, useState } from 'react';
import { createColumnHelper } from '@tanstack/react-table';
import { api } from '../../api';
import useFetch from '../../hooks/useFetch';
import Badge from '../../components/Badge';
import DataTable from '../../components/DataTable';
import { formatDate } from '../../utils/format';

const col = createColumnHelper();

export default function AdminUsers() {
  const { data, error, reload } = useFetch(() => api.adminUsers(), []);
  const [role, setRole] = useState('');
  useEffect(() => { document.title = 'Manage users | Hireway'; }, []);

  const run = async (fn) => { try { await fn(); reload(); } catch (e) { alert(e.message); } };

  const columns = useMemo(() => [
    col.accessor('name', { header: 'Name', cell: (c) => <strong>{c.getValue()}</strong> }),
    col.accessor('email', { header: 'Email' }),
    col.accessor('role', { header: 'Role', cell: (c) => <span className="role">{c.getValue()}</span> }),
    col.accessor('status', { header: 'Status', cell: (c) => <Badge status={c.getValue()} /> }),
    col.accessor('createdAt', { header: 'Joined', cell: (c) => formatDate(c.getValue()) }),
    col.display({
      id: 'actions', header: 'Actions',
      cell: (c) => {
        const u = c.row.original;
        if (u.role === 'admin') return <span className="muted small">Protected</span>;
        return (
          <span className="actions">
            <button className="btn btn-sm btn-outline" data-cy={`toggle-${u.id}`} onClick={() => run(() => api.setUserStatus(u.id, u.status === 'blocked' ? 'active' : 'blocked'))}>{u.status === 'blocked' ? 'Unblock' : 'Block'}</button>
            <button className="link-btn danger" onClick={() => window.confirm(`Delete ${u.email} and all their data?`) && run(() => api.deleteUser(u.id))}>Delete</button>
          </span>
        );
      },
    }),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], []);

  const rows = (data || []).filter((u) => !role || u.role === role);
  return (
    <>
      <h1 className="admin-title">Users</h1>
      {error && <p className="alert" role="alert">{error}</p>}
      <DataTable columns={columns} data={rows} searchPlaceholder="Search by name or email..."
        toolbar={<select className="input select-sm" aria-label="Filter by role" value={role} onChange={(e) => setRole(e.target.value)}><option value="">All roles</option><option value="seeker">Job seekers</option><option value="employer">Employers</option><option value="admin">Admins</option></select>} />
    </>
  );
}
