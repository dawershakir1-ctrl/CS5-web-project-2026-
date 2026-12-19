const jwt = require('jsonwebtoken');

class TokenService {
  constructor({ secret, expiresIn }) {
    this.secret = secret;
    this.expiresIn = expiresIn;
  }
  sign(user) {
    return jwt.sign({ role: user.role }, this.secret, { subject: String(user.id), expiresIn: this.expiresIn, algorithm: 'HS256' });
  }
  verify(token) {
    return jwt.verify(token, this.secret, { algorithms: ['HS256'] }); // pin the algorithm
  }
}
module.exports = TokenService;
