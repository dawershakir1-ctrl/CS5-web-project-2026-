const { NotFoundError, ForbiddenError } = require('../domain/errors');

// Loads a job only if it belongs to the employer's company. Other people's jobs look like "not found".
async function loadOwnedJob({ companyRepo, jobRepo }, ownerId, jobId) {
  const company = await companyRepo.findByOwner(ownerId);
  if (!company) throw new ForbiddenError('This account has no company profile');
  const job = await jobRepo.findById(jobId);
  if (!job || job.companyId !== company.id) throw new NotFoundError('Job not found');
  return { job, company };
}
module.exports = { loadOwnedJob };
