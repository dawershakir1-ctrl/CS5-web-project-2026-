import { useState } from 'react';
import { flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table';

// One table for every admin and employer screen: search, sortable headers and pagination (TanStack Table).
export default function DataTable({ columns, data, pageSize = 8, searchPlaceholder = 'Search this table...', empty = 'Nothing to show yet.', toolbar }) {
  const [sorting, setSorting] = useState([]);
  const [globalFilter, setGlobalFilter] = useState('');

  const table = useReactTable({
    data, columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  });

  const { pageIndex, pageSize: size } = table.getState().pagination;
  const total = table.getFilteredRowModel().rows.length;
  const rows = table.getRowModel().rows;

  return (
    <div className="data-table">
      <div className="table-toolbar">
        <input className="input" aria-label="Search table" placeholder={searchPlaceholder} value={globalFilter} onChange={(e) => setGlobalFilter(e.target.value)} />
        {toolbar}
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => {
                  const sortable = h.column.getCanSort();
                  const dir = h.column.getIsSorted();
                  return (
                    <th key={h.id} className={sortable ? 'sortable' : ''} onClick={sortable ? h.column.getToggleSortingHandler() : undefined}
                      aria-sort={dir ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                      {flexRender(h.column.columnDef.header, h.getContext())}{dir === 'asc' ? ' ▲' : dir === 'desc' ? ' ▼' : ''}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>{row.getVisibleCells().map((c) => <td key={c.id}>{flexRender(c.column.columnDef.cell, c.getContext())}</td>)}</tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={columns.length} className="muted">{empty}</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="pager">
        <span className="muted">{total === 0 ? '0 rows' : `Showing ${pageIndex * size + 1} to ${Math.min((pageIndex + 1) * size, total)} of ${total}`}</span>
        <span>
          <button className="btn btn-sm btn-outline" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>Previous</button>{' '}
          <button className="btn btn-sm btn-outline" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>Next</button>
        </span>
      </div>
    </div>
  );
}
