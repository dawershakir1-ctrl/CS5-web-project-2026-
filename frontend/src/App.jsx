import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import RoleRoute from './components/RoleRoute';
import AdminLayout from './components/AdminLayout';
import Home from './pages/Home';
import Jobs from './pages/Jobs';
import JobDetail from './pages/JobDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Notifications from './pages/Notifications';
import NotFound from './pages/NotFound';
import Profile from './pages/Profile';
import Applications from './pages/Applications';
import Saved from './pages/Saved';
import EmployerDashboard from './pages/employer/EmployerDashboard';
import JobFormPage from './pages/employer/JobFormPage';
import Applicants from './pages/employer/Applicants';
import FeatureJob from './pages/employer/FeatureJob';
import Company from './pages/employer/Company';
import AdminOverview from './pages/admin/AdminOverview';
import AdminJobs from './pages/admin/AdminJobs';
import AdminUsers from './pages/admin/AdminUsers';
import AdminCategories from './pages/admin/AdminCategories';
import AdminApplications from './pages/admin/AdminApplications';
import AdminAudit from './pages/admin/AdminAudit';
import { fetchSaved } from './store/savedSlice';
import { fetchUnread } from './store/notificationsSlice';
import { logout } from './store/authSlice';

const Audience = lazy(() => import('./pages/Audience')); // lazy-loaded route

export default function App() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);

  useEffect(() => {
    if (!user) return undefined;
    if (user.role === 'seeker') dispatch(fetchSaved());
    dispatch(fetchUnread());
    const timer = setInterval(() => dispatch(fetchUnread()), 60000); // poll for new notifications
    return () => clearInterval(timer);
  }, [dispatch, user]);

  useEffect(() => {
    const onExpired = () => dispatch(logout()); // the API said our session is no longer valid
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, [dispatch]);

  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Navbar />
      <main id="main">
        <Suspense fallback={<div className="wrap section"><p className="muted" role="status">Loading...</p></div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/jobs/:id" element={<JobDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/for-seekers" element={<Audience kind="seekers" />} />
            <Route path="/for-employers" element={<Audience kind="employers" />} />

            <Route element={<RoleRoute />}><Route path="/notifications" element={<Notifications />} /></Route>

            <Route element={<RoleRoute roles={['seeker']} />}>
              <Route path="/me" element={<Profile />} />
              <Route path="/applications" element={<Applications />} />
              <Route path="/saved" element={<Saved />} />
            </Route>

            <Route element={<RoleRoute roles={['employer']} />}>
              <Route path="/employer" element={<EmployerDashboard />} />
              <Route path="/employer/company" element={<Company />} />
              <Route path="/employer/jobs/new" element={<JobFormPage />} />
              <Route path="/employer/jobs/:id/edit" element={<JobFormPage />} />
              <Route path="/employer/jobs/:id/applicants" element={<Applicants />} />
              <Route path="/employer/jobs/:id/feature" element={<FeatureJob />} />
            </Route>

            <Route element={<RoleRoute roles={['admin']} />}>
              <Route element={<AdminLayout />}>
                <Route path="/admin" element={<AdminOverview />} />
                <Route path="/admin/jobs" element={<AdminJobs />} />
                <Route path="/admin/users" element={<AdminUsers />} />
                <Route path="/admin/categories" element={<AdminCategories />} />
                <Route path="/admin/applications" element={<AdminApplications />} />
                <Route path="/admin/audit" element={<AdminAudit />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
