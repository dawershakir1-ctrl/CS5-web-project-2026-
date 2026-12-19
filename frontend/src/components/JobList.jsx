import JobCard from './JobCard';

export default function JobList({ items, status = 'succeeded' }) {
  if (status === 'loading' && items.length === 0) return <p className="muted" role="status">Loading jobs...</p>;
  if (items.length === 0) return <div className="empty"><h3>No jobs found</h3><p>Try different keywords or clear some filters.</p></div>;
  return <div className="job-list">{items.map((j) => <JobCard key={j.id} job={j} />)}</div>;
}
