export const TYPE_LABEL = { 'full-time': 'Full-time', 'part-time': 'Part-time', remote: 'Remote', internship: 'Internship', contract: 'Contract' };
export const JOB_TYPES = Object.keys(TYPE_LABEL);

const k = (n) => (n >= 1000 ? `${Math.round(n / 1000)}k` : String(n));
export function formatSalary({ salaryMin, salaryMax }) {
  if (salaryMin != null && salaryMax != null) return `Rs ${k(salaryMin)} - ${k(salaryMax)} / month`;
  if (salaryMax != null) return `Up to Rs ${k(salaryMax)} / month`;
  if (salaryMin != null) return `From Rs ${k(salaryMin)} / month`;
  return 'Salary not shown';
}

export const formatDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export function timeAgo(iso) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return days <= 0 ? 'Today' : days === 1 ? '1 day ago' : `${days} days ago`;
}

export const STATUS_LABEL = {
  pending: 'Pending review', approved: 'Live', rejected: 'Rejected', closed: 'Closed',
  applied: 'Applied', shortlisted: 'Shortlisted', interview: 'Interview', hired: 'Hired', withdrawn: 'Withdrawn',
  active: 'Active', blocked: 'Blocked',
};
