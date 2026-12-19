const { In } = require('typeorm');

const escapeLike = (s) => s.replace(/[\\%_]/g, (c) => `\\${c}`);
const like = (s) => `%${escapeLike(s.toLowerCase())}%`;
const countMap = (rows, key) => Object.fromEntries(rows.map((r) => [r[key], Number(r.count)]));

class UserRepository {
  constructor(ds) { this.repo = ds.getRepository('User'); }
  findById(id) { return this.repo.findOneBy({ id }); }
  findByEmail(email) { return this.repo.findOneBy({ email }); }
  findByIds(ids) { return ids.length ? this.repo.findBy({ id: In(ids) }) : Promise.resolve([]); }
  create(data) { return this.repo.save(this.repo.create(data)); }
  async update(id, data) { await this.repo.update({ id }, data); return this.findById(id); }
  delete(id) { return this.repo.delete({ id }); }
  search({ q, role } = {}) {
    const qb = this.repo.createQueryBuilder('u');
    if (role) qb.andWhere('u.role = :role', { role });
    if (q) qb.andWhere("(LOWER(u.name) LIKE :q ESCAPE '\\' OR LOWER(u.email) LIKE :q ESCAPE '\\')", { q: like(q) });
    return qb.orderBy('u.createdAt', 'DESC').addOrderBy('u.id', 'DESC').getMany();
  }
  async countByRole() {
    return countMap(await this.repo.createQueryBuilder('u').select('u.role', 'role').addSelect('COUNT(*)', 'count').groupBy('u.role').getRawMany(), 'role');
  }
}

class CompanyRepository {
  constructor(ds) { this.repo = ds.getRepository('Company'); }
  findById(id) { return this.repo.findOneBy({ id }); }
  findByOwner(ownerId) { return this.repo.findOneBy({ ownerId }); }
  create(data) { return this.repo.save(this.repo.create(data)); }
  async update(id, data) { await this.repo.update({ id }, data); return this.findById(id); }
}

class CategoryRepository {
  constructor(ds) { this.repo = ds.getRepository('Category'); }
  findAll() { return this.repo.find({ order: { name: 'ASC' } }); }
  findById(id) { return this.repo.findOneBy({ id }); }
  findBySlug(slug) { return this.repo.findOneBy({ slug }); }
  create(data) { return this.repo.save(this.repo.create(data)); }
  async update(id, data) { await this.repo.update({ id }, data); return this.findById(id); }
  delete(id) { return this.repo.delete({ id }); }
}

class JobRepository {
  constructor(ds) { this.repo = ds.getRepository('Job'); }
  findById(id) { return this.repo.findOne({ where: { id }, relations: { company: true, category: true } }); }
  create(data) { return this.repo.save(this.repo.create(data)); }
  async update(id, data) { await this.repo.update({ id }, data); return this.findById(id); }
  delete(id) { return this.repo.delete({ id }); }

  // Every value is a bound parameter, so user input can never alter the SQL.
  search({ q, category, type, location, minSalary, status, publicOnly, today, companyId } = {}) {
    const qb = this.repo.createQueryBuilder('j').leftJoinAndSelect('j.company', 'co').leftJoinAndSelect('j.category', 'c');
    if (status) qb.andWhere('j.status = :status', { status });
    if (publicOnly) qb.andWhere("j.status = 'approved' AND (j.deadline IS NULL OR j.deadline >= :today)", { today });
    if (companyId) qb.andWhere('j.companyId = :companyId', { companyId });
    if (category) qb.andWhere('c.slug = :category', { category });
    if (type) qb.andWhere('j.type = :type', { type });
    if (location) qb.andWhere("LOWER(j.location) LIKE :location ESCAPE '\\'", { location: like(location) });
    if (minSalary != null) qb.andWhere('(j.salaryMax IS NOT NULL AND j.salaryMax >= :minSalary)', { minSalary });
    if (q) {
      qb.andWhere("(LOWER(j.title) LIKE :q ESCAPE '\\' OR LOWER(j.description) LIKE :q ESCAPE '\\' OR LOWER(co.name) LIKE :q ESCAPE '\\')", { q: like(q) });
    }
    return qb.orderBy('j.createdAt', 'DESC').addOrderBy('j.id', 'DESC').getMany();
  }
  async countByStatus() {
    return countMap(await this.repo.createQueryBuilder('j').select('j.status', 'status').addSelect('COUNT(*)', 'count').groupBy('j.status').getRawMany(), 'status');
  }
  async countByCategory() {
    const rows = await this.repo.createQueryBuilder('j').innerJoin('j.category', 'c').select('c.name', 'name').addSelect('COUNT(*)', 'count').groupBy('c.name').getRawMany();
    return rows.map((r) => ({ name: r.name, count: Number(r.count) })).sort((a, b) => b.count - a.count);
  }
  countInCategory(categoryId) { return this.repo.count({ where: { categoryId } }); }
}

class ApplicationRepository {
  constructor(ds) { this.repo = ds.getRepository('Application'); }
  findById(id) { return this.repo.findOne({ where: { id }, relations: { job: { company: true } } }); }
  findByJobAndSeeker(jobId, seekerId) { return this.repo.findOneBy({ jobId, seekerId }); }
  create(data) { return this.repo.save(this.repo.create(data)); }
  async update(id, data) { await this.repo.update({ id }, data); return this.findById(id); }
  listBySeeker(seekerId) { return this.repo.find({ where: { seekerId }, relations: { job: { company: true, category: true } }, order: { id: 'DESC' } }); }
  listByJob(jobId) { return this.repo.find({ where: { jobId }, order: { id: 'DESC' } }); }
  listAll() { return this.repo.find({ relations: { job: { company: true } }, order: { id: 'DESC' } }); }
  async countByStatus() {
    return countMap(await this.repo.createQueryBuilder('a').select('a.status', 'status').addSelect('COUNT(*)', 'count').groupBy('a.status').getRawMany(), 'status');
  }
  async countByJobIds(ids) {
    if (!ids.length) return {};
    const rows = await this.repo.createQueryBuilder('a').select('a.jobId', 'jobId').addSelect('COUNT(*)', 'count').where('a.jobId IN (:...ids)', { ids }).groupBy('a.jobId').getRawMany();
    return countMap(rows, 'jobId');
  }
}

class SavedJobRepository {
  constructor(ds) { this.repo = ds.getRepository('SavedJob'); }
  listByUser(userId) { return this.repo.find({ where: { userId }, relations: { job: { company: true, category: true } }, order: { id: 'DESC' } }); }
  async add(userId, jobId) {
    if (!(await this.repo.findOneBy({ userId, jobId }))) await this.repo.save(this.repo.create({ userId, jobId }));
  }
  remove(userId, jobId) { return this.repo.delete({ userId, jobId }); }
}

class NotificationRepository {
  constructor(ds) { this.repo = ds.getRepository('Notification'); }
  create(data) { return this.repo.save(this.repo.create(data)); }
  listByUser(userId) { return this.repo.find({ where: { userId }, order: { id: 'DESC' }, take: 50 }); }
  countUnread(userId) { return this.repo.count({ where: { userId, isRead: false } }); }
  markRead(userId, id) { return this.repo.update({ id, userId }, { isRead: true }); }
  markAllRead(userId) { return this.repo.update({ userId, isRead: false }, { isRead: true }); }
}

class PaymentRepository {
  constructor(ds) { this.repo = ds.getRepository('Payment'); }
  create(data) { return this.repo.save(this.repo.create(data)); }
}

class AuditRepository {
  constructor(ds) { this.repo = ds.getRepository('AuditLog'); }
  create(data) { return this.repo.save(this.repo.create(data)); }
  list() { return this.repo.find({ order: { id: 'DESC' }, take: 200 }); }
}

module.exports = {
  UserRepository, CompanyRepository, CategoryRepository, JobRepository, ApplicationRepository,
  SavedJobRepository, NotificationRepository, PaymentRepository, AuditRepository,
};
