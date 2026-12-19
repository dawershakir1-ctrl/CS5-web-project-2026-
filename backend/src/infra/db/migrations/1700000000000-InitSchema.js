const { Table } = require('typeorm');

module.exports = class InitSchema1700000000000 {
  constructor() { this.name = 'InitSchema1700000000000'; }

  async up(qr) {
    const ts = qr.connection.options.type === 'postgres' ? 'timestamp' : 'datetime';
    const id = () => ({ name: 'id', type: 'integer', isPrimary: true, isGenerated: true, generationStrategy: 'increment' });
    const created = () => ({ name: 'createdAt', type: ts, default: 'CURRENT_TIMESTAMP' });
    const str = (name, length, extra = {}) => ({ name, type: 'varchar', length: String(length), ...extra });
    const opt = (name, length) => str(name, length, { isNullable: true });
    const int = (name, extra = {}) => ({ name, type: 'integer', ...extra });
    const text = (name, extra = {}) => ({ name, type: 'text', ...extra });
    const fk = (col, table) => ({ columnNames: [col], referencedTableName: table, referencedColumnNames: ['id'], onDelete: 'CASCADE' });
    const make = (name, columns, extra = {}) => qr.createTable(new Table({ name, columns, ...extra }), true);

    await make('users', [
      id(), str('name', 80), str('email', 160, { isUnique: true }), str('passwordHash', 100),
      str('role', 20, { default: "'seeker'" }), str('status', 20, { default: "'active'" }),
      opt('headline', 120), text('bio', { isNullable: true }), opt('skills', 300), opt('location', 100), opt('phone', 30), opt('resumeUrl', 300), created(),
    ]);
    await make('companies', [
      id(), int('ownerId', { isUnique: true }), str('name', 120), opt('website', 200), opt('location', 100), text('about', { isNullable: true }), created(),
    ], { foreignKeys: [fk('ownerId', 'users')] });
    await make('categories', [id(), str('name', 60), str('slug', 60, { isUnique: true })]);
    await make('jobs', [
      id(), str('title', 140), text('description'), int('companyId'), int('categoryId'), str('type', 20), str('location', 100),
      int('salaryMin', { isNullable: true }), int('salaryMax', { isNullable: true }), str('status', 20, { default: "'pending'" }),
      opt('featuredUntil', 10), opt('deadline', 10), created(),
    ], { foreignKeys: [fk('companyId', 'companies'), fk('categoryId', 'categories')] });
    await make('applications', [
      id(), int('jobId'), int('seekerId'), text('coverLetter'), str('status', 20, { default: "'applied'" }), opt('employerNote', 500),
      created(), { name: 'updatedAt', type: ts, default: 'CURRENT_TIMESTAMP' },
    ], { uniques: [{ columnNames: ['jobId', 'seekerId'] }], foreignKeys: [fk('jobId', 'jobs'), fk('seekerId', 'users')] });
    await make('saved_jobs', [id(), int('userId'), int('jobId'), created()], {
      uniques: [{ columnNames: ['userId', 'jobId'] }], foreignKeys: [fk('userId', 'users'), fk('jobId', 'jobs')],
    });
    await make('notifications', [
      id(), int('userId'), str('message', 300), opt('link', 120), { name: 'isRead', type: 'boolean', default: false }, created(),
    ], { foreignKeys: [fk('userId', 'users')] });
    await make('payments', [
      id(), int('employerId'), int('jobId'), int('amount'), str('last4', 4), str('reference', 40), created(),
    ], { foreignKeys: [fk('employerId', 'users')] });
    await make('audit_logs', [
      id(), int('adminId'), str('action', 60), str('targetType', 30), int('targetId', { isNullable: true }), opt('details', 300), created(),
    ]);
  }

  async down(qr) {
    for (const t of ['audit_logs', 'payments', 'notifications', 'saved_jobs', 'applications', 'jobs', 'categories', 'companies', 'users']) {
      await qr.dropTable(t, true);
    }
  }
};
