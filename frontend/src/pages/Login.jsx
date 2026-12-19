import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../store/authSlice';

export const homeFor = (role) => (role === 'admin' ? '/admin' : role === 'employer' ? '/employer' : '/jobs');

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const status = useSelector((s) => s.auth.status);
  const emailRef = useRef(null); // useRef: focus the first field on arrival
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  useEffect(() => { document.title = 'Sign in | Hireway'; emailRef.current?.focus(); }, []);

  const submit = async (e) => {
    e.preventDefault(); setError('');
    try {
      const { user } = await dispatch(login(form)).unwrap();
      navigate(location.state?.from?.pathname || homeFor(user.role), { replace: true });
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="wrap section narrow">
      <h1 className="page-title">Sign in</h1>
      <form className="form" onSubmit={submit}>
        {error && <p className="alert" role="alert">{error}</p>}
        <div className="field"><label htmlFor="email">Email</label>
          <input id="email" data-cy="email" ref={emailRef} className="input" type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        <div className="field"><label htmlFor="password">Password</label>
          <input id="password" data-cy="password" className="input" type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
        <button className="btn" data-cy="login-submit" disabled={status === 'loading'}>{status === 'loading' ? 'Signing in...' : 'Sign in'}</button>
        <p className="muted">New here? <Link className="link" to="/register">Create an account</Link></p>
        <div className="demo-box">
          <strong>Demo accounts</strong>
          <span>Job seeker: seeker@hireway.dev / Seeker@12345</span>
          <span>Employer: employer@hireway.dev / Employer@12345</span>
          <span>Admin: admin@hireway.dev / Admin@12345</span>
        </div>
      </form>
    </div>
  );
}
