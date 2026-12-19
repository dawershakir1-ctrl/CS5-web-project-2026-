import { NavLink, Outlet } from 'react-router-dom';

const links = [['/admin', 'Overview', true], ['/admin/jobs', 'Jobs'], ['/admin/users', 'Users'], ['/admin/categories', 'Categories'], ['/admin/applications', 'Applications'], ['/admin/audit', 'Audit log']];

export default function AdminLayout() {
  return (
    <div className="admin">
      <aside className="admin-side" aria-label="Admin">
        <h2>Admin panel</h2>
        {links.map(([to, label, end]) => <NavLink key={to} to={to} end={end}>{label}</NavLink>)}
      </aside>
      <section className="admin-main"><Outlet /></section>
    </div>
  );
}
