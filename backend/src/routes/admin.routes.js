const { Router } = require('express');
const { wrap, requireAuth, requireRole, validate, parseId } = require('./middleware');
const { adminUsersQuery, adminJobsQuery, userStatusSchema, jobModerationSchema, categorySchema } = require('./schemas');

module.exports = ({ services, tokens, userRepo }) => {
  const r = Router();
  const a = services.admin;
  r.use('/admin', requireAuth(tokens, userRepo), requireRole('admin'));

  r.get('/admin/stats', wrap(async (req, res) => res.json(await a.stats())));

  r.get('/admin/users', validate(adminUsersQuery, 'query'), wrap(async (req, res) => res.json(await a.users(req.query))));
  r.put('/admin/users/:id/status', validate(userStatusSchema), wrap(async (req, res) => res.json(await a.setUserStatus(req.user, parseId(req.params.id), req.body.status))));
  r.delete('/admin/users/:id', wrap(async (req, res) => { await a.deleteUser(req.user, parseId(req.params.id)); res.status(204).end(); }));

  r.get('/admin/jobs', validate(adminJobsQuery, 'query'), wrap(async (req, res) => res.json(await a.jobs(req.query))));
  r.put('/admin/jobs/:id/status', validate(jobModerationSchema), wrap(async (req, res) => res.json(await a.moderateJob(req.user, parseId(req.params.id), req.body))));
  r.delete('/admin/jobs/:id', wrap(async (req, res) => { await a.deleteJob(req.user, parseId(req.params.id)); res.status(204).end(); }));

  r.post('/admin/categories', validate(categorySchema), wrap(async (req, res) => res.status(201).json(await a.createCategory(req.user, req.body))));
  r.put('/admin/categories/:id', validate(categorySchema), wrap(async (req, res) => res.json(await a.updateCategory(req.user, parseId(req.params.id), req.body))));
  r.delete('/admin/categories/:id', wrap(async (req, res) => { await a.deleteCategory(req.user, parseId(req.params.id)); res.status(204).end(); }));

  r.get('/admin/applications', wrap(async (req, res) => res.json(await a.applicationRows())));
  r.get('/admin/applications.csv', wrap(async (req, res) => {
    const csv = await a.applicationsCsv(req.user);
    res.type('text/csv').attachment('applications.csv').send(csv);
  }));
  r.get('/admin/audit', wrap(async (req, res) => res.json(await a.auditLog())));
  return r;
};
