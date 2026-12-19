import { useEffect, useState } from 'react';
import { api } from '../../api';
import useFetch from '../../hooks/useFetch';

const FIELDS = ['name', 'website', 'location', 'about'];

export default function Company() {
  const { data } = useFetch(() => api.company(), []);
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => { document.title = 'Company profile | Hireway'; }, []);
  useEffect(() => { if (data) setForm(Object.fromEntries(FIELDS.map((f) => [f, data[f] || '']))); }, [data]);
  if (!form) return <div className="wrap section"><p className="muted" role="status">Loading...</p></div>;
  const bind = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

  const submit = async (e) => {
    e.preventDefault(); setError(''); setNotice('');
    try { await api.updateCompany(form); setNotice('Company profile saved.'); } catch (err) { setError(err.message); }
  };

  return (
    <div className="wrap section">
      <h1 className="page-title">Company profile</h1>
      <p className="lead small">Candidates see this on every job you post.</p>
      <form className="form form-wide" onSubmit={submit}>
        {error && <p className="alert span2" role="alert">{error}</p>}
        {notice && <p className="ok span2" role="status">{notice}</p>}
        <div className="field"><label htmlFor="c-name">Company name</label><input id="c-name" className="input" required minLength={2} {...bind('name')} /></div>
        <div className="field"><label htmlFor="c-loc">Location</label><input id="c-loc" className="input" {...bind('location')} /></div>
        <div className="field span2"><label htmlFor="c-web">Website</label><input id="c-web" className="input" placeholder="https://..." {...bind('website')} /></div>
        <div className="field span2"><label htmlFor="c-about">About the company</label><textarea id="c-about" className="input" rows="6" maxLength={2000} {...bind('about')} /></div>
        <div className="span2"><button className="btn">Save company</button></div>
      </form>
    </div>
  );
}
