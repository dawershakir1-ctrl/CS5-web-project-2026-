const bcrypt = require('bcryptjs');

class PasswordHasher {
  constructor(cost = 12) { this.cost = cost; }
  hash(plain) { return bcrypt.hash(plain, this.cost); }
  compare(plain, hash) { return bcrypt.compare(plain, hash); }
}
module.exports = PasswordHasher;
