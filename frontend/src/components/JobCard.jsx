import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import { Icon } from './Icons';
import SaveJobButton from './SaveJobButton';
import { TYPE_LABEL, formatSalary, timeAgo } from '../utils/format';

export default function JobCard({ job, actions }) {
  return (
    <article className={`job-card ${job.isFeatured ? 'featured' : ''}`}>
      {job.isFeatured && <span className="ribbon">Featured</span>}
      <Avatar name={job.company?.name} />
      <div className="job-main">
        <h3><Link to={`/jobs/${job.id}`}>{job.title}</Link></h3>
        <p className="company">{job.company?.name}</p>
        <p className="meta">
          <span><Icon name="pin" />{job.location}</span>
          <span><Icon name="briefcase" />{TYPE_LABEL[job.type]}</span>
          <span><Icon name="money" />{formatSalary(job)}</span>
          <span><Icon name="clock" />{timeAgo(job.createdAt)}</span>
        </p>
      </div>
      <div className="job-actions">
        {actions || <><SaveJobButton jobId={job.id} /><Link to={`/jobs/${job.id}`} className="btn btn-sm">View job</Link></>}
      </div>
    </article>
  );
}
