const { NotFoundError } = require('../domain/errors');
const { isPublic, withFlags } = require('../domain/user');

class SavedJobService {
  constructor({ savedRepo, jobRepo }) { Object.assign(this, { savedRepo, jobRepo }); }

  async list(userId) {
    const rows = await this.savedRepo.listByUser(userId);
    return rows.map((r) => ({ id: r.id, jobId: r.jobId, job: withFlags(r.job) }));
  }
  async add(userId, jobId) {
    const job = await this.jobRepo.findById(jobId);
    if (!job || !isPublic(job)) throw new NotFoundError('Job not found');
    await this.savedRepo.add(userId, jobId);
    return this.list(userId);
  }
  async remove(userId, jobId) {
    await this.savedRepo.remove(userId, jobId);
    return this.list(userId);
  }
}
module.exports = SavedJobService;
