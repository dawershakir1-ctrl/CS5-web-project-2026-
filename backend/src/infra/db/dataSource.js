require('reflect-metadata');
const fs = require('fs');
const path = require('path');
const { DataSource } = require('typeorm');
const schemas = require('./schemas');
const InitSchema = require('./migrations/1700000000000-InitSchema');

function buildDataSource(cfg) {
  const common = {
    entities: Object.values(schemas),
    migrations: [InitSchema],
    migrationsRun: true, // tables are created by migrations, never by synchronize
    synchronize: false,
    logging: false,
  };

  if (cfg.type === 'sqljs') {
    if (cfg.file) fs.mkdirSync(path.dirname(path.resolve(cfg.file)), { recursive: true });
    return new DataSource({ ...common, type: 'sqljs', location: cfg.file, autoSave: Boolean(cfg.file) });
  }
  if (!cfg.url) throw new Error('DATABASE_URL is required when DB_TYPE=postgres (or set DB_TYPE=sqljs for a zero-install demo).');
  return new DataSource({ ...common, type: 'postgres', url: cfg.url, ssl: cfg.ssl ? { rejectUnauthorized: false } : false });
}
module.exports = { buildDataSource };
