import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '../api';
import { fetchJobs } from '../store/jobsSlice';
import useFetch from '../hooks/useFetch';
import JobList from '../components/JobList';
import { Icon } from '../components/Icons';

export default function Home() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, total, status, error } = useSelector((s) => s.jobs);
  const { data: categories } = useFetch(() => api.categories(), []);
  const [q, setQ] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => { document.title = 'Hireway: find exceptional jobs'; dispatch(fetchJobs({ limit: 6 })); }, [dispatch]);

  const search = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (location.trim()) params.set('location', location.trim());
    navigate(`/jobs?${params}`);
  };

  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <h1>Find the job<br />you deserve.</h1>
          <p>Search verified roles from employers who are hiring right now, apply in minutes and follow every application in one place.</p>
          <form className="hero-search" onSubmit={search} role="search">
            <label className="sr-only" htmlFor="hq">Job title or keyword</label>
            <input id="hq" className="input" placeholder="Job title or keyword" value={q} onChange={(e) => setQ(e.target.value)} />
            <label className="sr-only" htmlFor="hl">Location</label>
            <input id="hl" className="input" placeholder="City or Remote" value={location} onChange={(e) => setLocation(e.target.value)} />
            <button className="btn"><Icon name="search" size={16} /> Search Jobs</button>
          </form>
          <p className="hero-count">{total > 0 ? `${total} open jobs right now` : 'New jobs added every day'}</p>
        </div>
      </section>
      <div className="band-red">Recruitment made simple for job seekers and employers</div>

      <section className="wrap section">
        <h2 className="section-title">Browse by category</h2>
        <div className="cat-grid">
          {(categories || []).map((c) => <Link key={c.id} to={`/jobs?category=${c.slug}`} className="cat">{c.name}</Link>)}
        </div>
      </section>

      <section className="wrap section alt">
        <div className="section-head">
          <h2 className="section-title">Latest and featured jobs</h2>
          <Link className="link" to="/jobs">View all jobs</Link>
        </div>
        {error && <p className="alert" role="alert">{error}. Is the API running on port 4000?</p>}
        <JobList items={items} status={status} />
      </section>

      <section className="wrap section two-panels">
        <div className="panel-card">
          <h3>For job seekers</h3>
          <p>Create a profile once, apply with a short cover letter and see exactly where every application stands, from applied to hired.</p>
          <Link to="/register" className="btn">Create your profile</Link>
        </div>
        <div className="panel-card dark">
          <h3>For employers</h3>
          <p>Post a role, review applicants in one table and move people through shortlist, interview and hired. Feature a job to reach more people.</p>
          <Link to="/register" className="btn">Start hiring</Link>
        </div>
      </section>
      <div className="band-red big">
        <div className="wrap"><strong>Ready for your next move?</strong> <Link to="/jobs" className="btn btn-white">Search Jobs</Link></div>
      </div>
    </>
  );
}
