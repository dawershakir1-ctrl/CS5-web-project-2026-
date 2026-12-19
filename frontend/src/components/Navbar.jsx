import { Link, NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import { Icon, Logo } from './Icons';

export default function Navbar() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const savedCount = useSelector((s) => s.saved.items.length);
  const unread = useSelector((s) => s.notifications.unread);
  const role = user?.role;

  return (
    <header>
      <div className="topbar">
        <div className="wrap topbar-inner">
          <span>Hiring made simple. Free for job seekers.</span>
          <span><Link to="/for-employers">Post a job</Link><a href="mailto:support@hireway.example">support@hireway.example</a></span>
        </div>
      </div>
      <div className="nav">
        <div className="wrap nav-inner">
          <Link to="/" className="brand" aria-label="Hireway home"><Logo /></Link>
          <nav className="nav-links" aria-label="Main">
            <NavLink to="/jobs" className="btn btn-sm">Search Jobs</NavLink>
            {(!user || role === 'seeker') && <NavLink to="/for-seekers">For Job Seekers</NavLink>}
            {(!user || role === 'employer') && <NavLink to="/for-employers">For Employers</NavLink>}
            {role === 'seeker' && (<>
              <NavLink to="/applications">My Applications</NavLink>
              <NavLink to="/saved">Saved{savedCount > 0 && <span className="count">{savedCount}</span>}</NavLink>
              <NavLink to="/me">Profile</NavLink>
            </>)}
            {role === 'employer' && (<>
              <NavLink to="/employer" end>Dashboard</NavLink>
              <NavLink to="/employer/jobs/new">Post a Job</NavLink>
              <NavLink to="/employer/company">Company</NavLink>
            </>)}
            {role === 'admin' && <NavLink to="/admin">Admin Panel</NavLink>}
            {user ? (<>
              <NavLink to="/notifications" className="bell" aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}>
                <Icon name="bell" size={18} />{unread > 0 && <span className="count">{unread}</span>}
              </NavLink>
              <button className="link-btn" onClick={() => dispatch(logout())}>Sign out</button>
            </>) : (<>
              <NavLink to="/login">Sign in</NavLink>
              <Link to="/register" className="btn btn-sm btn-outline">Join free</Link>
            </>)}
          </nav>
        </div>
      </div>
    </header>
  );
}
