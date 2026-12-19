const { NotFoundError, ValidationError } = require('../domain/errors');
const { todayString, isPublic, withFlags } = require('../domain/user');
const { loadOwnedJob } = require('./ownership');

class JobService {
  constructor({ jobRepo, categoryRepo, companyRepo, applicationRepo }) {
    Object.assign(this, { jobRepo, categoryRepo, companyRepo, applicationRepo });
  }

  categories() { return this.categoryRepo.findAll(); }

  // Public search: approved jobs only, featured employers first, paged.
  async searchPublic({ page = 1, limit = 10, ...filters }) {
    const all = (await this.jobRepo.search({ ...filters, publicOnly: true, today: todayString() })).map(withFlags);
    const sorted = [...all.filter((j) => j.isFeatured), ...all.filter((j) => !j.isFeatured)];
    const pages = Math.max(Math.ceil(sorted.length / limit), 1);
    return { items: sorted.slice((page - 1) * limit, page * limit), total: sorted.length, page, pages };
  }

  // Visitors only see public jobs. The owner and admins can also preview pending ones.
  async get(id, user) {
    const job = await this.jobRepo.findById(id);
    if (!job) throw new NotFoundError('Job not found');
    let allowed = isPublic(job) || (user && user.role === 'admin');
    if (!allowed && user && user.role === 'employer') {
      const company = await this.companyRepo.findByOwner(user.id);
      allowed = Boolean(company && company.id === job.companyId);
    }
    if (!allowed) throw new NotFoundError('Job not found');
    return withFlags(job);
  }

  async getOwned(ownerId, id) { return withFlags((await loadOwnedJob(this, ownerId, id)).job); }

  async assertCategory(categoryId) {
    if (!(await this.categoryRepo.findById(categoryId))) throw new ValidationError('Unknown category');
  }

  async create(ownerId, data) {
    const { companyRepo } = this;
    const company = await companyRepo.findByOwner(ownerId);
    if (!company) throw new ValidationError('Create your company profile first');
    await this.assertCategory(data.categoryId);
    const job = await this.jobRepo.create({ ...data, salaryMin: data.salaryMin ?? null, salaryMax: data.salaryMax ?? null, deadline: data.deadline ?? null, companyId: company.id, status: 'pending' });
    return withFlags(await this.jobRepo.findById(job.id));
  }

  // Editing sends the job back to the admin for review.
  async update(ownerId, id, data) {
    await loadOwnedJob(this, ownerId, id);
    await this.assertCategory(data.categoryId);
    const job = await this.jobRepo.update(id, { ...data, salaryMin: data.salaryMin ?? null, salaryMax: data.salaryMax ?? null, deadline: data.deadline ?? null, status: 'pending' });
    return withFlags(job);
  }

  async close(ownerId, id) { await loadOwnedJob(this, ownerId, id); await this.jobRepo.update(id, { status: 'closed' }); }
  async remove(ownerId, id) { await loadOwnedJob(this, ownerId, id); await this.jobRepo.delete(id); }

  async mine(ownerId) {
    const company = await this.companyRepo.findByOwner(ownerId);
    if (!company) return [];
    const jobs = await this.jobRepo.search({ companyId: company.id });
    const counts = await this.applicationRepo.countByJobIds(jobs.map((j) => j.id));
    return jobs.map((j) => ({ ...withFlags(j), applicantCount: counts[j.id] || 0 }));
  }
}
module.exports = JobService;
