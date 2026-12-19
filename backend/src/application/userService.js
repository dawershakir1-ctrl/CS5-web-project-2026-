const { ConflictError, NotFoundError, ValidationError, ForbiddenError } = require('../domain/errors');
const { toPublicUser } = require('../domain/user');

class UserService {
  constructor({ userRepo, companyRepo, hasher }) {
    this.userRepo = userRepo;
    this.companyRepo = companyRepo;
    this.hasher = hasher;
  }

  async register({ name, email, password, role = 'seeker', companyName }) {
    // The public API can only create seekers and employers. Admins are seeded from the environment.
    if (!['seeker', 'employer'].includes(role)) throw new ValidationError('Invalid account type');
    const normalized = email.trim().toLowerCase();
    if (await this.userRepo.findByEmail(normalized)) throw new ConflictError('An account with this email already exists');

    const passwordHash = await this.hasher.hash(password);
    let user;
    try {
      user = await this.userRepo.create({ name: name.trim(), email: normalized, passwordHash, role, status: 'active' });
    } catch (err) {
      if (/unique|duplicate/i.test(err.message)) throw new ConflictError('An account with this email already exists');
      throw err;
    }
    if (role === 'employer') await this.companyRepo.create({ ownerId: user.id, name: companyName.trim() });
    return this.getProfile(user.id);
  }

  async getProfile(id) {
    const user = await this.userRepo.findById(id);
    if (!user) throw new NotFoundError('User not found');
    const company = user.role === 'employer' ? await this.companyRepo.findByOwner(id) : null;
    return { ...toPublicUser(user), company };
  }

  async updateProfile(id, data) {
    await this.userRepo.update(id, data);
    return this.getProfile(id);
  }

  async getCompany(ownerId) {
    const company = await this.companyRepo.findByOwner(ownerId);
    if (!company) throw new ForbiddenError('This account has no company profile');
    return company;
  }

  async updateCompany(ownerId, data) {
    const company = await this.getCompany(ownerId);
    return this.companyRepo.update(company.id, data);
  }
}
module.exports = UserService;
