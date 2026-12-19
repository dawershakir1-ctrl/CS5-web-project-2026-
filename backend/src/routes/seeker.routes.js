const { Router } = require('express');
const { wrap, requireAuth, requireRole, validate, parseId } = require('./middleware');
const { applySchema, savedSchema } = require('./schemas');

module.exports = ({ services, tokens, userRepo }) => {
  const r = Router();
  const seeker = [requireAuth(tokens, userRepo), requireRole('seeker')];

  r.post('/applications', seeker, validate(applySchema), wrap(async (req, res) => {
    res.status(201).json(await services.applications.apply(req.user.id, req.body));
  }));
  r.get('/applications/mine', seeker, wrap(async (req, res) => res.json(await services.applications.mine(req.user.id))));
  r.delete('/applications/:id', seeker, wrap(async (req, res) => res.json(await services.applications.withdraw(req.user.id, parseId(req.params.id)))));

  r.get('/saved-jobs', seeker, wrap(async (req, res) => res.json(await services.saved.list(req.user.id))));
  r.post('/saved-jobs', seeker, validate(savedSchema), wrap(async (req, res) => res.status(201).json(await services.saved.add(req.user.id, req.body.jobId))));
  r.delete('/saved-jobs/:jobId', seeker, wrap(async (req, res) => res.json(await services.saved.remove(req.user.id, parseId(req.params.jobId)))));
  return r;
};
