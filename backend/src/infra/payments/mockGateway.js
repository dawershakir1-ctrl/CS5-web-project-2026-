const crypto = require('crypto');
const { PaymentError } = require('../../domain/errors');

// Demo only: no real money moves. Card numbers ending in 0000 are declined.
class MockPaymentGateway {
  async charge({ cardNumber, amount }) {
    await new Promise((resolve) => setTimeout(resolve, 150));
    if (cardNumber.endsWith('0000')) {
      throw new PaymentError('Card declined (demo rule: numbers ending in 0000 always fail)');
    }
    return { reference: `MOCK-${crypto.randomBytes(4).toString('hex').toUpperCase()}`, last4: cardNumber.slice(-4), amount };
  }
}
module.exports = MockPaymentGateway;
