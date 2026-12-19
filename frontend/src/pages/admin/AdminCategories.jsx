import { useEffect, useMemo, useState } from 'react';
import { createColumnHelper } from '@tanstack/react-table';
import { api } from '../../api';
import useFetch from '../../hooks/useFetch';
import DataTable from '../../components/DataTable';

const col = createColumnHelper();

export default function AdminCategories() {
  const { data, error: loadError, reload } = useFetch(() => api.categories(), []);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { document.title = 'Categories | Hireway'; }, []);

  const run = async (fn) => { setError(''); try { await fn(); reload(); } catch (e) { setError(e.message); } };
  const add = async (e) => { e.preventDefault(); await run(() => api.createCategory(name)); setName(''); };

  const columns = useMemo(() => [
    col.accessor('name', { header: 'Category', cell: (c) => <strong>{c.getValue()}</strong> }),
    col.accessor('slug', { header: 'URL name' }),
    col.display({
      id: 'actions', header: 'Actions',
      cell: (c) => {
        const cat = c.row.original;
        return (
          <span className="actions">
            <button className="btn btn-sm btn-outline" onClick={() => { const n = window.prompt('New name:', cat.name); if (n && n.trim()) run(() => api.updateCategory(cat.id, n.trim())); }}>Rename</button>
            <button className="link-btn danger" onClick={() => window.confirm(`Delete "${cat.name}"?`) && run(() => api.deleteCategory(cat.id))}>Delete</button>
          </span>
        );
      },
    }),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], []);

  return (
    <>
      <h1 className="admin-title">Categories</h1>
      <form className="inline-form" onSubmit={add}>
        <label className="sr-only" htmlFor="newcat">New category</label>
        <input id="newcat" className="input" placeholder="New category name" required minLength={2} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn">Add category</button>
      </form>
      {(error || loadError) && <p className="alert" role="alert">{error || loadError}</p>}
      <DataTable columns={columns} data={data || []} searchPlaceholder="Search categories..." />
    </>
  );
}
