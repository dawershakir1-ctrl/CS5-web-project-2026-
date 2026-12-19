const { Router } = require('express');
const { wrap, requireAuth, validate, parseId } = require('./middleware');
const { profileSchema } = require('./schemas');

// Routes for any signed-in user: profile and notifications.
module.exports = ({ services, tokens, userRepo }) => {
  const r = Router();
  const auth = requireAuth(tokens, userRepo);

  r.get('/profile', auth, wrap(async (req, res) => res.json({ user: await services.users.getProfile(req.user.id) })));
  r.put('/profile', auth, validate(profileSchema), wrap(async (req, res) => {
    res.json({ user: await services.users.updateProfile(req.user.id, req.body) });
  }));

  r.get('/notifications', auth, wrap(async (req, res) => res.json(await services.notifications.list(req.user.id))));
  r.get('/notifications/unread-count', auth, wrap(async (req, res) => res.json(await services.notifications.unread(req.user.id))));
  r.post('/notifications/read-all', auth, wrap(async (req, res) => { await services.notifications.markAllRead(req.user.id); res.status(204).end(); }));
  r.post('/notifications/:id/read', auth, wrap(async (req, res) => { await services.notifications.markRead(req.user.id, parseId(req.params.id)); res.status(204).end(); }));
  return r;
};
