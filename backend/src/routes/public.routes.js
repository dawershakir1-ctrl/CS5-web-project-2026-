const { Router } = require('express');
const { wrap, optionalAuth, validate, parseId } = require('./middleware');
const { registerSchema, loginSchema, jobsQuerySchema } = require('./schemas');

module.exports = ({ services, tokens, userRepo, authLimiter }) => {
  const r = Router();
  r.get('/ping', (req, res) => res.type('text').send('pong')); // health check (Lab Week 3)

  r.post('/users', authLimiter, validate(registerSchema), wrap(async (req, res) => {
    res.status(201).json({ user: await services.users.register(req.body) });
  }));
  r.post('/login', authLimiter, validate(loginSchema), wrap(async (req, res) => res.json(await services.auth.login(req.body))));

  r.get('/categories', wrap(async (req, res) => res.json(await services.jobs.categories())));
  r.get('/jobs', validate(jobsQuerySchema, 'query'), wrap(async (req, res) => res.json(await services.jobs.searchPublic(req.query))));
  r.get('/jobs/:id', optionalAuth(tokens, userRepo), wrap(async (req, res) => {
    res.json(await services.jobs.get(parseId(req.params.id), req.user));
  }));
  return r;
};
