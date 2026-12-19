const { buildDataSource } = require('../../src/infra/db/dataSource');
const { buildContainer } = require('../../src/container');
const { seed } = require('../../src/infra/db/seed');
const { createApp } = require('../../src/app');

// Real stack (routes -> services -> repositories -> TypeORM) on an in-memory database.
async function createTestApp() {
  const dataSource = buildDataSource({ type: 'sqljs' });
  await dataSource.initialize();
  const container = buildContainer(dataSource, { bcryptCost: 4 });
  await seed(dataSource, container.hasher, { demo: true, adminEmail: 'admin@hireway.dev', adminPassword: 'Admin@12345' });
  const app = createApp(container, { rateLimiting: false });
  return { app, dataSource };
}
module.exports = { createTestApp };
