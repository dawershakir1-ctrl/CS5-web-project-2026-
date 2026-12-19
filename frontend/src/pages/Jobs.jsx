import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '../api';
import { fetchJobs } from '../store/jobsSlice';
import useFetch from '../hooks/useFetch';
import JobList from '../components/JobList';
import Pager from '../components/Pager';
import { JOB_TYPES, TYPE_LABEL } from '../utils/format';

const KEYS = ['q', 'location', 'category', 'type', 'minSalary'];

export default function Jobs() {
  const dispatch = useDispatch();
  const [params, setParams] = useSearchParams();
  const { items, total, page, pages, status, error } = useSelector((s) => s.jobs);
  const { data: categories } = useFetch(() => api.categories(), []);
  const current = Object.fromEntries(KEYS.map((k) => [k, params.get(k) || '']));
  const pageNo = Number(params.get('page')) || 1;
  const [form, setForm] = useState(current);

  useEffect(() => { document.title = 'Search jobs | Hireway'; }, []);
  useEffect(() => { setForm(current); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [params]);
  useEffect(() => { dispatch(fetchJobs({ ...current, page: pageNo, limit: 8 })); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [dispatch, params]);

  const bind = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });
  const apply = (e) => {
    e.preventDefault();
    const next = new URLSearchParams();
    KEYS.forEach((k) => form[k] && next.set(k, form[k]));
    setParams(next);
  };
  const goTo = (p) => { const next = new URLSearchParams(params); next.set('page', p); setParams(next); window.scrollTo({ top: 0 }); };

  return (
    <div className="wrap section">
      <h1 className="page-title">Search jobs</h1>
      <div className="jobs-layout">
        <form className="filters" onSubmit={apply}>
          <h2>Filters</h2>
          <div className="field"><label htmlFor="f-q">Keyword</label><input id="f-q" className="input" placeholder="Title, skill or company" {...bind('q')} /></div>
          <div className="field"><label htmlFor="f-loc">Location</label><input id="f-loc" className="input" placeholder="e.g. Lahore" {...bind('location')} /></div>
          <div className="field">
            <label htmlFor="f-cat">Category</label>
            <select id="f-cat" className="input" {...bind('category')}>
              <option value="">All categories</option>
              {(categories || []).map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="f-type">Job type</label>
            <select id="f-type" className="input" {...bind('type')}>
              <option value="">Any type</option>
              {JOB_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}
            </select>
          </div>
          <div className="field"><label htmlFor="f-sal">Minimum salary (Rs / month)</label><input id="f-sal" className="input" type="number" min="0" step="5000" {...bind('minSalary')} /></div>
          <button className="btn">Apply filters</button>
          <button type="button" className="link-btn" onClick={() => setParams(new URLSearchParams())}>Clear all</button>
        </form>

        <div>
          {error && <p className="alert" role="alert">{error}</p>}
          <p className="muted" aria-live="polite">{status === 'loading' ? 'Searching...' : `${total} job${total === 1 ? '' : 's'} found`}</p>
          <JobList items={items} status={status} />
          <Pager page={page} pages={pages} onChange={goTo} />
        </div>
      </div>
    </div>
  );
}
