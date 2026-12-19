const UserService = require('../src/application/userService');
const { ConflictError, ValidationError } = require('../src/domain/errors');

// Lab Week 6: unit tests with mocked repositories (no database involved)
describe('UserService', () => {
  const makeService = () => {
    const userRepo = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(async (data) => ({ id: 1, createdAt: new Date(), ...data })),
    };
    const companyRepo = { create: jest.fn(async (d) => ({ id: 5, ...d })), findByOwner: jest.fn(async () => ({ id: 5, name: 'Acme' })) };
    const hasher = { hash: jest.fn(async (p) => `hashed:${p}`) };
    userRepo.findById.mockImplementation(async (id) => ({ id, name: 'Dawer', email: 'd@x.com', role: 'employer', status: 'active', passwordHash: 'secret' }));
    return { service: new UserService({ userRepo, companyRepo, hasher }), userRepo, companyRepo, hasher };
  };

  test('registers a seeker, hashes the password and hides the hash', async () => {
    const { service, userRepo, hasher, companyRepo } = makeService();
    userRepo.findByEmail.mockResolvedValue(null);
    userRepo.findById.mockResolvedValue({ id: 1, name: 'Dawer', email: 'dawer@example.com', role: 'seeker', status: 'active', passwordHash: 'x' });

    const user = await service.register({ name: ' Dawer ', email: 'Dawer@Example.com', password: 'Secret123', role: 'seeker' });

    expect(hasher.hash).toHaveBeenCalledWith('Secret123');
    expect(userRepo.create).toHaveBeenCalledWith(expect.objectContaining({ email: 'dawer@example.com', name: 'Dawer', role: 'seeker' }));
    expect(companyRepo.create).not.toHaveBeenCalled();
    expect(user).not.toHaveProperty('passwordHash');
  });

  test('registering an employer also creates the company', async () => {
    const { service, userRepo, companyRepo } = makeService();
    userRepo.findByEmail.mockResolvedValue(null);
    await service.register({ name: 'Sara', email: 's@x.com', password: 'Secret123', role: 'employer', companyName: ' Acme ' });
    expect(companyRepo.create).toHaveBeenCalledWith({ ownerId: 1, name: 'Acme' });
  });

  test('never creates an admin through registration', async () => {
    const { service, userRepo } = makeService();
    userRepo.findByEmail.mockResolvedValue(null);
    await expect(service.register({ name: 'Eve', email: 'e@x.com', password: 'Secret123', role: 'admin' })).rejects.toBeInstanceOf(ValidationError);
    expect(userRepo.create).not.toHaveBeenCalled();
  });

  test('rejects a duplicate email', async () => {
    const { service, userRepo } = makeService();
    userRepo.findByEmail.mockResolvedValue({ id: 9 });
    await expect(service.register({ name: 'A B', email: 'a@b.com', password: 'Secret123', role: 'seeker' })).rejects.toBeInstanceOf(ConflictError);
    expect(userRepo.create).not.toHaveBeenCalled();
  });
});
