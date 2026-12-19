import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../store/authSlice';
import { homeFor } from './Login';

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const status = useSelector((s) => s.auth.status);
  const [role, setRole] = useState('seeker');
  const [form, setForm] = useState({ name: '', email: '', password: '', companyName: '' });
  const [error, setError] = useState('');

  useEffect(() => { document.title = 'Join | Hireway'; }, []);
  const bind = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

  const submit = async (e) => {
    e.preventDefault(); setError('');
    const payload = { name: form.name, email: form.email, password: form.password, role, ...(role === 'employer' ? { companyName: form.companyName } : {}) };
    try {
      const { user } = await dispatch(register(payload)).unwrap();
      navigate(homeFor(user.role), { replace: true });
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="wrap section narrow">
      <h1 className="page-title">Create your account</h1>
      <div className="seg" role="group" aria-label="Account type">
        <button type="button" className={role === 'seeker' ? 'on' : ''} aria-pressed={role === 'seeker'} onClick={() => setRole('seeker')}>I am looking for a job</button>
        <button type="button" className={role === 'employer' ? 'on' : ''} aria-pressed={role === 'employer'} onClick={() => setRole('employer')}>I am hiring</button>
      </div>
      <form className="form" onSubmit={submit}>
        {error && <p className="alert" role="alert">{error}</p>}
        <div className="field"><label htmlFor="name">Full name</label><input id="name" className="input" autoComplete="name" required {...bind('name')} /></div>
        {role === 'employer' && <div className="field"><label htmlFor="company">Company name</label><input id="company" className="input" required minLength={2} {...bind('companyName')} /></div>}
        <div className="field"><label htmlFor="email">Email</label><input id="email" className="input" type="email" autoComplete="email" required {...bind('email')} /></div>
        <div className="field"><label htmlFor="password">Password</label>
          <input id="password" className="input" type="password" autoComplete="new-password" minLength={8} required {...bind('password')} />
          <small className="hint">At least 8 characters, with a letter and a number.</small></div>
        <button className="btn" disabled={status === 'loading'}>{status === 'loading' ? 'Creating...' : 'Create account'}</button>
        <p className="muted">Already registered? <Link className="link" to="/login">Sign in</Link></p>
      </form>
    </div>
  );
}
