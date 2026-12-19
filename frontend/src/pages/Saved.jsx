import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import JobList from '../components/JobList';

export default function Saved() {
  const items = useSelector((s) => s.saved.items);
  useEffect(() => { document.title = 'Saved jobs | Hireway'; }, []);
  return (
    <div className="wrap section">
      <h1 className="page-title">Saved jobs</h1>
      {items.length === 0
        ? <div className="empty"><h3>Nothing saved yet</h3><p>Tap Save on any job to keep it here.</p><Link className="btn" to="/jobs">Search jobs</Link></div>
        : <JobList items={items.map((i) => i.job)} />}
    </div>
  );
}
