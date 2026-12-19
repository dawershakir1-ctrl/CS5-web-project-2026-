const { Router } = require('express');

module.exports = (deps) => {
  const r = Router();
  for (const file of ['public', 'account', 'seeker', 'employer', 'admin']) r.use(require(`./${file}.routes`)(deps));
  return r;
};
