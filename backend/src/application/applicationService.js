const { NotFoundError, ConflictError, ValidationError } = require('../domain/errors');
const { toApplicant, isPublic } = require('../domain/user');
const { loadOwnedJob } = require('./ownership');

class ApplicationService {
  constructor({ applicationRepo, jobRepo, companyRepo, userRepo, notifications }) {
    Object.assign(this, { applicationRepo, jobRepo, companyRepo, userRepo, notifications });
  }

  async apply(seekerId, { jobId, coverLetter }) {
    const job = await this.jobRepo.findById(jobId);
    if (!job || !isPublic(job)) throw new NotFoundError('This job is no longer open');
    if (await this.applicationRepo.findByJobAndSeeker(jobId, seekerId)) throw new ConflictError('You have already applied to this job');
    let application;
    try {
      application = await this.applicationRepo.create({ jobId, seekerId, coverLetter, status: 'applied' });
    } catch (err) {
      if (/unique|duplicate/i.test(err.message)) throw new ConflictError('You have already applied to this job');
      throw err;
    }
    const [seeker, company] = await Promise.all([this.userRepo.findById(seekerId), this.companyRepo.findById(job.companyId)]);
    await this.notifications.notify(company.ownerId, `${seeker.name} applied for "${job.title}"`, `/employer/jobs/${job.id}/applicants`);
    return application;
  }

  mine(seekerId) { return this.applicationRepo.listBySeeker(seekerId); }

  async withdraw(seekerId, id) {
    const app = await this.applicationRepo.findById(id);
    if (!app || app.seekerId !== seekerId) throw new NotFoundError('Application not found');
    if (app.status === 'hired') throw new ValidationError('A hired application cannot be withdrawn');
    return this.applicationRepo.update(id, { status: 'withdrawn' });
  }

  async forJob(ownerId, jobId) {
    const { job } = await loadOwnedJob(this, ownerId, jobId);
    const apps = await this.applicationRepo.listByJob(jobId);
    const users = await this.userRepo.findByIds([...new Set(apps.map((a) => a.seekerId))]);
    const byId = Object.fromEntries(users.map((u) => [u.id, u]));
    return { job, applicants: apps.map((a) => ({ ...a, seeker: toApplicant(byId[a.seekerId]) })) };
  }

  async setStatus(ownerId, id, { status, note }) {
    const app = await this.applicationRepo.findById(id);
    if (!app) throw new NotFoundError('Application not found');
    const { job, company } = await loadOwnedJob(this, ownerId, app.jobId);
    if (app.status === 'withdrawn') throw new ValidationError('The applicant withdrew this application');
    const updated = await this.applicationRepo.update(id, { status, employerNote: note ?? app.employerNote });
    if (status !== app.status) {
      await this.notifications.notify(app.seekerId, `Your application for "${job.title}" at ${company.name} is now ${status}`, '/applications');
    }
    return updated;
  }
}
module.exports = ApplicationService;
