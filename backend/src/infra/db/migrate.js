const config = require('../../config');
const { buildDataSource } = require('./dataSource');

(async () => {
  const ds = buildDataSource(config.db);
  await ds.initialize(); // migrationsRun: true applies anything pending
  console.log('Migrations are up to date.');
  await ds.destroy();
})().catch((e) => { console.error(e); process.exit(1); });
