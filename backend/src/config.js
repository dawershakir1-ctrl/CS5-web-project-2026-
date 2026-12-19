require('dotenv').config();

const env = process.env;
const isProd = env.NODE_ENV === 'production';

if (isProd && (env.JWT_SECRET || '').length < 32) {
  throw new Error('JWT_SECRET must be set to a random string of at least 32 characters in production.');
}
if (isProd && env.ADMIN_EMAIL && (env.ADMIN_PASSWORD || '').length < 12) {
  throw new Error('ADMIN_PASSWORD must be at least 12 characters in production.');
}

module.exports = {
  isProd,
  port: Number(env.PORT) || 4000,
  jwtSecret: env.JWT_SECRET || 'dev-only-secret-do-not-use-in-production',
  jwtExpiresIn: env.JWT_EXPIRES_IN || '2h',
  clientOrigin: env.CLIENT_ORIGIN || 'http://localhost:5173',
  seedDemo: env.SEED_DEMO ? env.SEED_DEMO === 'true' : !isProd,
  // The admin account can never be created through the public API; it is seeded from the environment.
  adminEmail: env.ADMIN_EMAIL || (isProd ? undefined : 'admin@hireway.dev'),
  adminPassword: env.ADMIN_PASSWORD || (isProd ? undefined : 'Admin@12345'),
  db: {
    type: env.DB_TYPE || 'postgres',
    url: env.DATABASE_URL,
    ssl: env.DB_SSL === 'true',
    file: env.SQLJS_FILE || './data/hireway.sqlite',
  },
};
