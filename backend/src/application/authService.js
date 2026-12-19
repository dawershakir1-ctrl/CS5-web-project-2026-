const { UnauthorizedError, ForbiddenError } = require('../domain/errors');
const { toPublicUser } = require('../domain/user');

class AuthService {
  constructor({ userRepo, hasher, tokens }) {
    this.userRepo = userRepo;
    this.hasher = hasher;
    this.tokens = tokens;
  }

  async login({ email, password }) {
    const user = await this.userRepo.findByEmail(email.trim().toLowerCase());
    // Always run one bcrypt comparison so response time does not reveal which emails exist.
    const hash = user ? user.passwordHash : await this.dummyHash();
    const ok = await this.hasher.compare(password, hash);
    if (!user || !ok) throw new UnauthorizedError('Invalid email or password');
    if (user.status === 'blocked') throw new ForbiddenError('Your account has been blocked. Please contact support.');
    return { token: this.tokens.sign(user), user: toPublicUser(user) };
  }

  dummyHash() {
    this._dummy = this._dummy || this.hasher.hash('not-a-real-password');
    return this._dummy;
  }
}
module.exports = AuthService;
