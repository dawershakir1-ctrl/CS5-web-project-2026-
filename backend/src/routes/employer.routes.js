const { Router } = require('express');
const { wrap, requireAuth, requireRole, validate, parseId } = require('./middleware');
const { companySchema, jobSchema, applicationStatusSchema, checkoutSchema } = require('./schemas');

module.exports = ({ services, tokens, userRepo }) => {
  const r = Router();
  r.use('/employer', requireAuth(tokens, userRepo), requireRole('employer'));

  r.get('/employer/company', wrap(async (req, res) => res.json(await services.users.getCompany(req.user.id))));
  r.put('/employer/company', validate(companySchema), wrap(async (req, res) => res.json(await services.users.updateCompany(req.user.id, req.body))));

  r.get('/employer/jobs', wrap(async (req, res) => res.json(await services.jobs.mine(req.user.id))));
  r.post('/employer/jobs', validate(jobSchema), wrap(async (req, res) => res.status(201).json(await services.jobs.create(req.user.id, req.body))));
  r.get('/employer/jobs/:id', wrap(async (req, res) => res.json(await services.jobs.getOwned(req.user.id, parseId(req.params.id)))));
  r.put('/employer/jobs/:id', validate(jobSchema), wrap(async (req, res) => res.json(await services.jobs.update(req.user.id, parseId(req.params.id), req.body))));
  r.post('/employer/jobs/:id/close', wrap(async (req, res) => { await services.jobs.close(req.user.id, parseId(req.params.id)); res.status(204).end(); }));
  r.delete('/employer/jobs/:id', wrap(async (req, res) => { await services.jobs.remove(req.user.id, parseId(req.params.id)); res.status(204).end(); }));
  r.post('/employer/jobs/:id/feature', validate(checkoutSchema), wrap(async (req, res) => {
    res.status(201).json(await services.features.feature(req.user.id, parseId(req.params.id), req.body));
  }));

  r.get('/employer/jobs/:id/applications', wrap(async (req, res) => res.json(await services.applications.forJob(req.user.id, parseId(req.params.id)))));
  r.put('/employer/applications/:id', validate(applicationStatusSchema), wrap(async (req, res) => {
    res.json(await services.applications.setStatus(req.user.id, parseId(req.params.id), req.body));
  }));
  return r;
};
