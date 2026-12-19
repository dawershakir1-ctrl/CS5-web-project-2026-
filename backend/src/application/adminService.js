const { NotFoundError, ForbiddenError, ConflictError } = require('../domain/errors');
const { toPublicUser, withFlags } = require('../domain/user');

const slugify = (s) => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
// CSV injection guard: spreadsheets treat cells that start with = + - @ as formulas.
const cell = (v) => {
  let s = v == null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

class AdminService {
  constructor(deps) { Object.assign(this, deps); }

  async audit(admin, action, targetType, targetId, details) {
    await this.auditRepo.create({ adminId: admin.id, action, targetType, targetId: targetId ?? null, details: details ? String(details).slice(0, 300) : null });
  }

  async stats() {
    const [roles, jobs, apps, byCategory] = await Promise.all([
      this.userRepo.countByRole(), this.jobRepo.countByStatus(), this.applicationRepo.countByStatus(), this.jobRepo.countByCategory(),
    ]);
    const fill = (obj, keys) => { const out = Object.fromEntries(keys.map((k) => [k, obj[k] || 0])); out.total = Object.values(out).reduce((a, b) => a + b, 0); return out; };
    return {
      users: fill(roles, ['seeker', 'employer', 'admin']),
      jobs: fill(jobs, ['pending', 'approved', 'rejected', 'closed']),
      applications: fill(apps, ['applied', 'shortlisted', 'interview', 'rejected', 'hired', 'withdrawn']),
      byCategory,
    };
  }

  async users(filters) { return (await this.userRepo.search(filters)).map(toPublicUser); }

  async setUserStatus(admin, userId, status) {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new NotFoundError('User not found');
    if (user.role === 'admin') throw new ForbiddenError('Admin accounts cannot be blocked');
    await this.userRepo.update(userId, { status });
    await this.audit(admin, status === 'blocked' ? 'user.block' : 'user.unblock', 'user', userId, user.email);
    return toPublicUser(await this.userRepo.findById(userId));
  }

  async deleteUser(admin, userId) {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new NotFoundError('User not found');
    if (user.role === 'admin') throw new ForbiddenError('Admin accounts cannot be deleted');
    await this.userRepo.delete(userId);
    await this.audit(admin, 'user.delete', 'user', userId, user.email);
  }

  async jobs(filters) { return (await this.jobRepo.search(filters)).map(withFlags); }

  async moderateJob(admin, jobId, { status, reason }) {
    const job = await this.jobRepo.findById(jobId);
    if (!job) throw new NotFoundError('Job not found');
    await this.jobRepo.update(jobId, { status });
    const company = await this.companyRepo.findById(job.companyId);
    const verdict = status === 'approved' ? 'was approved and is now live' : `was rejected${reason ? `: ${reason}` : ''}`;
    await this.notifications.notify(company.ownerId, `Your job "${job.title}" ${verdict}`, status === 'approved' ? `/jobs/${jobId}` : '/employer');
    await this.audit(admin, `job.${status === 'approved' ? 'approve' : 'reject'}`, 'job', jobId, job.title);
    return withFlags(await this.jobRepo.findById(jobId));
  }

  async deleteJob(admin, jobId) {
    const job = await this.jobRepo.findById(jobId);
    if (!job) throw new NotFoundError('Job not found');
    await this.jobRepo.delete(jobId);
    await this.audit(admin, 'job.delete', 'job', jobId, job.title);
  }

  async createCategory(admin, { name }) {
    const slug = slugify(name);
    if (!slug || (await this.categoryRepo.findBySlug(slug))) throw new ConflictError('A category with this name already exists');
    const cat = await this.categoryRepo.create({ name, slug });
    await this.audit(admin, 'category.create', 'category', cat.id, name);
    return cat;
  }

  async updateCategory(admin, id, { name }) {
    if (!(await this.categoryRepo.findById(id))) throw new NotFoundError('Category not found');
    const slug = slugify(name);
    const clash = await this.categoryRepo.findBySlug(slug);
    if (!slug || (clash && clash.id !== id)) throw new ConflictError('A category with this name already exists');
    const cat = await this.categoryRepo.update(id, { name, slug });
    await this.audit(admin, 'category.update', 'category', id, name);
    return cat;
  }

  async deleteCategory(admin, id) {
    const cat = await this.categoryRepo.findById(id);
    if (!cat) throw new NotFoundError('Category not found');
    if ((await this.jobRepo.countInCategory(id)) > 0) throw new ConflictError('This category still has jobs. Move or delete them first.');
    await this.categoryRepo.delete(id);
    await this.audit(admin, 'category.delete', 'category', id, cat.name);
  }

  async applicationRows() {
    const apps = await this.applicationRepo.listAll();
    const users = await this.userRepo.findByIds([...new Set(apps.map((a) => a.seekerId))]);
    const byId = Object.fromEntries(users.map((u) => [u.id, u]));
    return apps.map((a) => ({
      id: a.id, status: a.status, createdAt: a.createdAt, jobTitle: a.job?.title, company: a.job?.company?.name,
      applicantName: byId[a.seekerId]?.name, applicantEmail: byId[a.seekerId]?.email,
    }));
  }

  async applicationsCsv(admin) {
    const rows = await this.applicationRows();
    const header = ['Application ID', 'Applied on', 'Status', 'Job', 'Company', 'Applicant', 'Applicant email'];
    const lines = rows.map((r) => [r.id, new Date(r.createdAt).toISOString().slice(0, 10), r.status, r.jobTitle, r.company, r.applicantName, r.applicantEmail].map(cell).join(','));
    await this.audit(admin, 'applications.export', 'application', null, `${rows.length} rows`);
    return [header.map(cell).join(','), ...lines].join('\r\n');
  }

  async auditLog() {
    const logs = await this.auditRepo.list();
    const admins = await this.userRepo.findByIds([...new Set(logs.map((l) => l.adminId))]);
    const byId = Object.fromEntries(admins.map((u) => [u.id, u.name]));
    return logs.map((l) => ({ ...l, adminName: byId[l.adminId] || 'Deleted admin' }));
  }
}
module.exports = AdminService;
