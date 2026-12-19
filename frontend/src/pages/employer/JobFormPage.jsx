import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api';
import useFetch from '../../hooks/useFetch';
import { JOB_TYPES, TYPE_LABEL } from '../../utils/format';

const blank = { title: '', description: '', categoryId: '', type: 'full-time', location: '', salaryMin: '', salaryMax: '', deadline: '' };
const num = (v) => (v === '' ? null : Number(v));

// One form for "post a job" and "edit a job".
export default function JobFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: categories } = useFetch(() => api.categories(), []);
  const { data: existing } = useFetch(() => (id ? api.myJob(id) : Promise.resolve(null)), [id]);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { document.title = `${id ? 'Edit' : 'Post'} a job | Hireway`; }, [id]);
  useEffect(() => {
    if (existing) setForm({ ...blank, ...Object.fromEntries(Object.keys(blank).map((k) => [k, existing[k] ?? ''])) });
  }, [existing]);
  useEffect(() => {
    if (categories && !form.categoryId && !id) setForm((f) => ({ ...f, categoryId: String(categories[0]?.id ?? '') }));
  }, [categories, id, form.categoryId]);

  const bind = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    const payload = { ...form, categoryId: Number(form.categoryId), salaryMin: num(form.salaryMin), salaryMax: num(form.salaryMax), deadline: form.deadline || null };
    try {
      if (id) await api.updateJob(id, payload); else await api.createJob(payload);
      navigate('/employer', { state: { notice: id ? 'Changes saved. The job will be reviewed again before it goes live.' : 'Your job was submitted. It will go live as soon as an admin approves it.' } });
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <div className="wrap section">
      <h1 className="page-title">{id ? 'Edit job' : 'Post a job'}</h1>
      <form className="form form-wide" onSubmit={submit}>
        {error && <p className="alert span2" role="alert">{error}</p>}
        <div className="field span2"><label htmlFor="j-title">Job title</label><input id="j-title" data-cy="job-title" className="input" required minLength={3} maxLength={140} {...bind('title')} /></div>
        <div className="field"><label htmlFor="j-cat">Category</label>
          <select id="j-cat" className="input" required {...bind('categoryId')}>{(categories || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div className="field"><label htmlFor="j-type">Job type</label>
          <select id="j-type" className="input" {...bind('type')}>{JOB_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}</select></div>
        <div className="field"><label htmlFor="j-loc">Location</label><input id="j-loc" className="input" required placeholder="City or Remote" {...bind('location')} /></div>
        <div className="field"><label htmlFor="j-dl">Apply by (optional)</label><input id="j-dl" className="input" type="date" {...bind('deadline')} /></div>
        <div className="field"><label htmlFor="j-min">Minimum salary (Rs / month)</label><input id="j-min" className="input" type="number" min="0" {...bind('salaryMin')} /></div>
        <div className="field"><label htmlFor="j-max">Maximum salary (Rs / month)</label><input id="j-max" className="input" type="number" min="0" {...bind('salaryMax')} /></div>
        <div className="field span2"><label htmlFor="j-desc">Description</label>
          <textarea id="j-desc" data-cy="job-desc" className="input" rows="9" required minLength={30} maxLength={5000} placeholder="What will this person do? What skills help? What do you offer?" {...bind('description')} /></div>
        <div className="span2"><button className="btn" data-cy="job-submit" disabled={busy}>{busy ? 'Saving...' : id ? 'Save changes' : 'Submit for approval'}</button></div>
      </form>
    </div>
  );
}
