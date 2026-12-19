import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { api } from '../api';
import useFetch from '../hooks/useFetch';

const FIELDS = ['headline', 'location', 'phone', 'skills', 'resumeUrl', 'bio'];

export default function Profile() {
  const savedCount = useSelector((s) => s.saved.items.length);
  const { data: apps } = useFetch(() => api.myApplications(), []);
  const { data: profile } = useFetch(() => api.profile(), []);
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => { document.title = 'My profile | Hireway'; }, []);
  useEffect(() => {
    if (profile) setForm({ name: profile.user.name, ...Object.fromEntries(FIELDS.map((f) => [f, profile.user[f] || ''])) });
  }, [profile]);

  if (!form) return <div className="wrap section"><p className="muted" role="status">Loading...</p></div>;
  const complete = Math.round((FIELDS.filter((f) => form[f]).length / FIELDS.length) * 100);
  const bind = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

  const submit = async (e) => {
    e.preventDefault(); setError(''); setNotice('');
    try { await api.updateProfile(form); setNotice('Profile saved.'); } catch (err) { setError(err.message); }
  };

  return (
    <div className="wrap section">
      <h1 className="page-title">My profile</h1>
      <div className="stats">
        <Link to="/applications" className="stat"><strong>{apps ? apps.length : '-'}</strong><span>Applications</span></Link>
        <Link to="/saved" className="stat"><strong>{savedCount}</strong><span>Saved jobs</span></Link>
        <div className="stat"><strong>{complete}%</strong><span>Profile complete</span><div className="meter" role="progressbar" aria-valuenow={complete} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${complete}%` }} /></div></div>
      </div>
      <form className="form form-wide" onSubmit={submit}>
        {error && <p className="alert span2" role="alert">{error}</p>}
        {notice && <p className="ok span2" role="status">{notice}</p>}
        <div className="field"><label htmlFor="p-name">Full name</label><input id="p-name" className="input" required {...bind('name')} /></div>
        <div className="field"><label htmlFor="p-head">Headline</label><input id="p-head" className="input" placeholder="e.g. Junior web developer" {...bind('headline')} /></div>
        <div className="field"><label htmlFor="p-loc">Location</label><input id="p-loc" className="input" {...bind('location')} /></div>
        <div className="field"><label htmlFor="p-phone">Phone</label><input id="p-phone" className="input" {...bind('phone')} /></div>
        <div className="field span2"><label htmlFor="p-skills">Skills (comma separated)</label><input id="p-skills" className="input" placeholder="React, Node.js, SQL" {...bind('skills')} /></div>
        <div className="field span2"><label htmlFor="p-resume">Resume link</label><input id="p-resume" className="input" placeholder="https://..." {...bind('resumeUrl')} /></div>
        <div className="field span2"><label htmlFor="p-bio">About you</label><textarea id="p-bio" className="input" rows="5" maxLength={2000} {...bind('bio')} /></div>
        <div className="span2"><button className="btn">Save profile</button></div>
      </form>
    </div>
  );
}
