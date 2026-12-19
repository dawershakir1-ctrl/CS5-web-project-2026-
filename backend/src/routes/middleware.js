const { AppError, UnauthorizedError, ForbiddenError, ValidationError, NotFoundError } = require('../domain/errors');

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const readToken = (req) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  return scheme === 'Bearer' && token ? token : null;
};

// JWT middleware. The user is re-loaded from the database on every request, so a blocked
// account or a changed role takes effect immediately instead of when the token expires.
const requireAuth = (tokens, userRepo) => async (req, res, next) => {
  try {
    const token = readToken(req);
    if (!token) throw new UnauthorizedError('Missing or malformed Authorization header');
    let payload;
    try { payload = tokens.verify(token); } catch { throw new UnauthorizedError('Invalid or expired token'); }
    const user = await userRepo.findById(Number(payload.sub));
    if (!user) throw new UnauthorizedError('Account not found');
    if (user.status === 'blocked') throw new ForbiddenError('Your account has been blocked. Please contact support.');
    req.user = { id: user.id, role: user.role, name: user.name };
    next();
  } catch (err) { next(err); }
};

// Public routes still learn who is calling (e.g. so an employer can preview a pending job).
const optionalAuth = (tokens, userRepo) => async (req, res, next) => {
  try {
    const token = readToken(req);
    if (token) {
      const user = await userRepo.findById(Number(tokens.verify(token).sub));
      if (user && user.status !== 'blocked') req.user = { id: user.id, role: user.role, name: user.name };
    }
  } catch { /* treat as anonymous */ }
  next();
};

const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : next(new ForbiddenError('You do not have permission to do that'));

const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) return next(new ValidationError(result.error.issues.map((i) => i.message).join('; ')));
  req[source] = result.data;
  next();
};

const parseId = (value) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new ValidationError('Invalid id');
  return id;
};

const notFound = (req, res, next) => next(new NotFoundError('Route not found'));

const errorHandler = () => (err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err instanceof AppError) return res.status(err.status).json({ error: { message: err.message, code: err.code } });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: { message: 'Request body is not valid JSON', code: 'BAD_JSON' } });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: { message: 'Request body is too large', code: 'TOO_LARGE' } });
  console.error(err);
  res.status(500).json({ error: { message: 'Something went wrong on our side', code: 'INTERNAL' } });
};

module.exports = { wrap, requireAuth, optionalAuth, requireRole, validate, parseId, notFound, errorHandler };
