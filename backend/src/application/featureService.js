const { ValidationError } = require('../domain/errors');
const { FEATURE_FEE, FEATURE_DAYS } = require('../domain/constants');
const { extendFrom, withFlags } = require('../domain/user');
const { loadOwnedJob } = require('./ownership');

// Employers can pay (mock payment) to pin an approved job to the top of search results.
class FeatureService {
  constructor({ jobRepo, companyRepo, paymentRepo, gateway, notifications }) {
    Object.assign(this, { jobRepo, companyRepo, paymentRepo, gateway, notifications });
  }

  async feature(ownerId, jobId, payment) {
    const { job } = await loadOwnedJob(this, ownerId, jobId);
    if (job.status !== 'approved') throw new ValidationError('Only approved jobs can be featured');
    const receipt = await this.gateway.charge({ cardNumber: payment.cardNumber, amount: FEATURE_FEE });
    const featuredUntil = extendFrom(job.featuredUntil, FEATURE_DAYS);
    const updated = await this.jobRepo.update(jobId, { featuredUntil });
    // Only the last 4 digits are kept. Full card data is never stored.
    await this.paymentRepo.create({ employerId: ownerId, jobId, amount: FEATURE_FEE, last4: receipt.last4, reference: receipt.reference });
    await this.notifications.notify(ownerId, `"${job.title}" is featured until ${featuredUntil}`, `/employer`);
    return { job: withFlags(updated), receipt: { reference: receipt.reference, amount: FEATURE_FEE, last4: receipt.last4 } };
  }
}
module.exports = FeatureService;
