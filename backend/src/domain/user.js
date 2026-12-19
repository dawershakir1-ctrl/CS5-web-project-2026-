// Never expose the password hash outside the application layer.
const toPublicUser = (u) => ({
  id: u.id, name: u.name, email: u.email, role: u.role, status: u.status,
  headline: u.headline, bio: u.bio, skills: u.skills, location: u.location,
  phone: u.phone, resumeUrl: u.resumeUrl, createdAt: u.createdAt,
});
const toApplicant = (u) => (u ? { id: u.id, name: u.name, email: u.email, headline: u.headline, skills: u.skills, location: u.location, phone: u.phone, resumeUrl: u.resumeUrl } : null);

const todayString = () => new Date().toISOString().slice(0, 10);
const addDays = (days) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

// A job is public when approved and not past its closing date.
const isPublic = (job) => job.status === 'approved' && (!job.deadline || job.deadline >= todayString());
const withFlags = (job) => ({ ...job, isFeatured: Boolean(job.featuredUntil && job.featuredUntil >= todayString()) });

module.exports = { toPublicUser, toApplicant, todayString, addDays, isPublic, withFlags };

// Adds days to an ISO date string (or to today when the date is missing or already in the past).
const extendFrom = (dateStr, days) => {
  const base = dateStr && dateStr >= todayString() ? new Date(`${dateStr}T00:00:00Z`) : new Date();
  return new Date(base.getTime() + days * 86400000).toISOString().slice(0, 10);
};
module.exports.extendFrom = extendFrom;
