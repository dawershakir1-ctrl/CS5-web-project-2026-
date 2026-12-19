const { EntitySchema } = require('typeorm');

const id = () => ({ type: 'int', primary: true, generated: true });
const createdAt = () => ({ type: Date, createDate: true });
const str = (length, extra = {}) => ({ type: 'varchar', length, ...extra });
const opt = (length) => str(length, { nullable: true });
const text = () => ({ type: 'text', nullable: true });

const User = new EntitySchema({
  name: 'User', tableName: 'users',
  columns: {
    id: id(), name: str(80), email: str(160, { unique: true }), passwordHash: str(100),
    role: str(20, { default: 'seeker' }), status: str(20, { default: 'active' }),
    headline: opt(120), bio: text(), skills: opt(300), location: opt(100), phone: opt(30), resumeUrl: opt(300),
    createdAt: createdAt(),
  },
});

const Company = new EntitySchema({
  name: 'Company', tableName: 'companies',
  columns: { id: id(), ownerId: { type: 'int', unique: true }, name: str(120), website: opt(200), location: opt(100), about: text(), createdAt: createdAt() },
});

const Category = new EntitySchema({
  name: 'Category', tableName: 'categories',
  columns: { id: id(), name: str(60), slug: str(60, { unique: true }) },
});

const Job = new EntitySchema({
  name: 'Job', tableName: 'jobs',
  columns: {
    id: id(), title: str(140), description: { type: 'text' }, companyId: { type: 'int' }, categoryId: { type: 'int' },
    type: str(20), location: str(100), salaryMin: { type: 'int', nullable: true }, salaryMax: { type: 'int', nullable: true },
    status: str(20, { default: 'pending' }), featuredUntil: opt(10), deadline: opt(10), createdAt: createdAt(),
  },
  relations: {
    company: { type: 'many-to-one', target: 'Company', joinColumn: { name: 'companyId' } },
    category: { type: 'many-to-one', target: 'Category', joinColumn: { name: 'categoryId' } },
  },
});

const Application = new EntitySchema({
  name: 'Application', tableName: 'applications',
  columns: {
    id: id(), jobId: { type: 'int' }, seekerId: { type: 'int' }, coverLetter: { type: 'text' },
    status: str(20, { default: 'applied' }), employerNote: opt(500), createdAt: createdAt(), updatedAt: { type: Date, updateDate: true },
  },
  uniques: [{ columns: ['jobId', 'seekerId'] }],
  relations: { job: { type: 'many-to-one', target: 'Job', joinColumn: { name: 'jobId' }, onDelete: 'CASCADE' } },
});

const SavedJob = new EntitySchema({
  name: 'SavedJob', tableName: 'saved_jobs',
  columns: { id: id(), userId: { type: 'int' }, jobId: { type: 'int' }, createdAt: createdAt() },
  uniques: [{ columns: ['userId', 'jobId'] }],
  relations: { job: { type: 'many-to-one', target: 'Job', joinColumn: { name: 'jobId' }, onDelete: 'CASCADE' } },
});

const Notification = new EntitySchema({
  name: 'Notification', tableName: 'notifications',
  columns: { id: id(), userId: { type: 'int' }, message: str(300), link: opt(120), isRead: { type: 'boolean', default: false }, createdAt: createdAt() },
});

const Payment = new EntitySchema({
  name: 'Payment', tableName: 'payments',
  columns: { id: id(), employerId: { type: 'int' }, jobId: { type: 'int' }, amount: { type: 'int' }, last4: str(4), reference: str(40), createdAt: createdAt() },
});

const AuditLog = new EntitySchema({
  name: 'AuditLog', tableName: 'audit_logs',
  columns: { id: id(), adminId: { type: 'int' }, action: str(60), targetType: str(30), targetId: { type: 'int', nullable: true }, details: opt(300), createdAt: createdAt() },
});

module.exports = { User, Company, Category, Job, Application, SavedJob, Notification, Payment, AuditLog };
