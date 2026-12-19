const config = require('./config');
const R = require('./infra/repositories');
const PasswordHasher = require('./infra/security/passwordHasher');
const TokenService = require('./infra/security/tokenService');
const MockPaymentGateway = require('./infra/payments/mockGateway');
const UserService = require('./application/userService');
const AuthService = require('./application/authService');
const JobService = require('./application/jobService');
const ApplicationService = require('./application/applicationService');
const SavedJobService = require('./application/savedJobService');
const NotificationService = require('./application/notificationService');
const FeatureService = require('./application/featureService');
const AdminService = require('./application/adminService');

// The only place where concrete classes are wired together (dependency injection).
function buildContainer(ds, { bcryptCost = 12 } = {}) {
  const userRepo = new R.UserRepository(ds);
  const companyRepo = new R.CompanyRepository(ds);
  const categoryRepo = new R.CategoryRepository(ds);
  const jobRepo = new R.JobRepository(ds);
  const applicationRepo = new R.ApplicationRepository(ds);
  const savedRepo = new R.SavedJobRepository(ds);
  const paymentRepo = new R.PaymentRepository(ds);
  const auditRepo = new R.AuditRepository(ds);
  const notifications = new NotificationService({ notificationRepo: new R.NotificationRepository(ds) });

  const hasher = new PasswordHasher(bcryptCost);
  const tokens = new TokenService({ secret: config.jwtSecret, expiresIn: config.jwtExpiresIn });
  const gateway = new MockPaymentGateway();

  return {
    hasher, tokens, userRepo,
    services: {
      users: new UserService({ userRepo, companyRepo, hasher }),
      auth: new AuthService({ userRepo, hasher, tokens }),
      jobs: new JobService({ jobRepo, categoryRepo, companyRepo, applicationRepo }),
      applications: new ApplicationService({ applicationRepo, jobRepo, companyRepo, userRepo, notifications }),
      saved: new SavedJobService({ savedRepo, jobRepo }),
      notifications,
      features: new FeatureService({ jobRepo, companyRepo, paymentRepo, gateway, notifications }),
      admin: new AdminService({ userRepo, companyRepo, categoryRepo, jobRepo, applicationRepo, auditRepo, notifications }),
    },
  };
}
module.exports = { buildContainer };
