const config = require('./config');
const { buildDataSource } = require('./infra/db/dataSource');
const { buildContainer } = require('./container');
const { seed } = require('./infra/db/seed');
const { createApp } = require('./app');

(async () => {
  const ds = buildDataSource(config.db);
  await ds.initialize(); // also runs pending migrations
  const container = buildContainer(ds);
  await seed(ds, container.hasher, { demo: config.seedDemo, adminEmail: config.adminEmail, adminPassword: config.adminPassword });

  const app = createApp(container, { clientOrigin: config.clientOrigin, isProd: config.isProd });
  const server = app.listen(config.port, () => console.log(`Hireway API listening on http://localhost:${config.port}`));

  const stop = () => server.close(() => ds.destroy().then(() => process.exit(0)));
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
})().catch((err) => { console.error(err); process.exit(1); });
