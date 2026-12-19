const request = require('supertest');
const { createTestApp } = require('./helpers/testApp');
const { DEMO } = require('../src/infra/db/seed');

let app, dataSource;
beforeAll(async () => ({ app, dataSource } = await createTestApp()));
afterAll(() => dataSource.destroy());

const post = (url, body, token) => { const r = request(app).post(url).send(body); return token ? r.set(bearer(token)) : r; };
const bearer = (t) => ({ Authorization: `Bearer ${t}` });
const login = async (email, password) => (await post('/login', { email, password })).body.token;
const as = {
  admin: () => login('admin@hireway.dev', 'Admin@12345'),
  employer: () => login(DEMO.employer.email, DEMO.employer.password),
  seeker: () => login(DEMO.seeker.email, DEMO.seeker.password),
};

const jobBody = (over = {}) => ({
  title: 'Support Engineer', description: 'Help customers solve problems quickly and kindly, and work closely with our product team.',
  categoryId: 8, type: 'full-time', location: 'Islamabad', salaryMin: 50000, salaryMax: 80000, ...over,
});

describe('auth + registration', () => {
  test('GET /ping returns pong', async () => {
    const res = await request(app).get('/ping');
    expect(res.text).toBe('pong');
  });

  test('registers a seeker and an employer (employer gets a company)', async () => {
    const s = await post('/users', { name: 'Ali Khan', email: 'ali@example.com', password: 'Secret123', role: 'seeker' });
    expect(s.status).toBe(201);
    expect(JSON.stringify(s.body)).not.toMatch(/passwordHash|Secret123/);

    const e = await post('/users', { name: 'Zara Noor', email: 'zara@example.com', password: 'Secret123', role: 'employer', companyName: 'Zara Labs' });
    expect(e.body.user.company.name).toBe('Zara Labs');
    expect((await post('/users', { name: 'No Co', email: 'noco@example.com', password: 'Secret123', role: 'employer' })).status).toBe(400);
  });

  test('cannot self-register as admin or inject extra fields', async () => {
    expect((await post('/users', { name: 'Eve', email: 'eve@example.com', password: 'Secret123', role: 'admin' })).status).toBe(400);
    expect((await post('/users', { name: 'Eve', email: 'eve@example.com', password: 'Secret123', status: 'active' })).status).toBe(400);
  });

  test('login gives the same generic error for bad password and unknown email', async () => {
    const a = await post('/login', { email: DEMO.seeker.email, password: 'wrong-pass1' });
    const b = await post('/login', { email: 'ghost@example.com', password: 'wrong-pass1' });
    expect([a.status, b.status]).toEqual([401, 401]);
    expect(a.body.error.message).toBe(b.body.error.message);
  });

  test('GET /profile requires a valid token and returns the user', async () => {
    expect((await request(app).get('/profile')).status).toBe(401);
    const res = await request(app).get('/profile').set(bearer(await as.seeker()));
    expect(res.body.user.email).toBe(DEMO.seeker.email);
    expect(res.body.user).not.toHaveProperty('passwordHash');
  });

  test('profile update validates links (no javascript: URLs)', async () => {
    const t = await as.seeker();
    const bad = await request(app).put('/profile').set(bearer(t)).send({ resumeUrl: 'javascript:alert(1)' });
    expect(bad.status).toBe(400);
    const ok = await request(app).put('/profile').set(bearer(t)).send({ headline: 'Full-stack learner', resumeUrl: 'https://example.com/cv' });
    expect(ok.body.user.headline).toBe('Full-stack learner');
  });
});

describe('role-based access', () => {
  test('seekers cannot use employer or admin routes; employers cannot use admin routes', async () => {
    const seeker = await as.seeker();
    const employer = await as.employer();
    expect((await post('/employer/jobs', jobBody(), seeker)).status).toBe(403);
    expect((await request(app).get('/admin/stats').set(bearer(seeker))).status).toBe(403);
    expect((await request(app).get('/admin/users').set(bearer(employer))).status).toBe(403);
    expect((await request(app).get('/admin/stats')).status).toBe(401);
    expect((await post('/applications', { jobId: 1, coverLetter: 'x'.repeat(30) }, employer)).status).toBe(403);
  });
});

describe('job lifecycle: post, moderate, apply, track', () => {
  let jobId;

  test('a new job is pending and invisible until an admin approves it', async () => {
    const employer = await as.employer();
    const created = await post('/employer/jobs', jobBody({ title: 'Support Engineer' }), employer);
    expect(created.status).toBe(201);
    expect(created.body.status).toBe('pending');
    jobId = created.body.id;

    expect((await request(app).get(`/jobs/${jobId}`)).status).toBe(404);
    const titles = (await request(app).get('/jobs').query({ q: 'support engineer' })).body.items.map((j) => j.title);
    expect(titles).not.toContain('Support Engineer');
    expect((await request(app).get(`/jobs/${jobId}`).set(bearer(employer))).status).toBe(200); // owner preview
    expect((await post(`/applications`, { jobId, coverLetter: 'I would love this role and have the skills.' }, await as.seeker())).status).toBe(404);

    const admin = await as.admin();
    const approved = await request(app).put(`/admin/jobs/${jobId}/status`).set(bearer(admin)).send({ status: 'approved' });
    expect(approved.body.status).toBe('approved');
    expect((await request(app).get(`/jobs/${jobId}`)).status).toBe(200);
  });

  test("employers cannot touch other employers' jobs", async () => {
    const other = await login('employer2@hireway.dev', DEMO.employer.password);
    expect((await request(app).get(`/employer/jobs/${jobId}`).set(bearer(other))).status).toBe(404);
    expect((await request(app).put(`/employer/jobs/${jobId}`).set(bearer(other)).send(jobBody())).status).toBe(404);
    expect((await request(app).delete(`/employer/jobs/${jobId}`).set(bearer(other))).status).toBe(404);
  });

  test('seeker applies once, employer shortlists, seeker is notified, seeker withdraws', async () => {
    const seeker = await as.seeker();
    const employer = await as.employer();
    const apply = await post('/applications', { jobId, coverLetter: 'I would love this role and have the skills.' }, seeker);
    expect(apply.status).toBe(201);
    expect((await post('/applications', { jobId, coverLetter: 'I would love this role and have the skills.' }, seeker)).status).toBe(409);

    const list = await request(app).get(`/employer/jobs/${jobId}/applications`).set(bearer(employer));
    expect(list.body.applicants).toHaveLength(1);
    expect(list.body.applicants[0].seeker.email).toBe(DEMO.seeker.email);
    expect(JSON.stringify(list.body)).not.toContain('passwordHash');

    const before = (await request(app).get('/notifications/unread-count').set(bearer(seeker))).body.count;
    const upd = await request(app).put(`/employer/applications/${apply.body.id}`).set(bearer(employer)).send({ status: 'shortlisted', note: 'Great fit' });
    expect(upd.body.status).toBe('shortlisted');
    const after = (await request(app).get('/notifications/unread-count').set(bearer(seeker))).body.count;
    expect(after).toBe(before + 1);

    const mine = await request(app).get('/applications/mine').set(bearer(seeker));
    expect(mine.body.find((a) => a.jobId === jobId).status).toBe('shortlisted');
    const withdrawn = await request(app).delete(`/applications/${apply.body.id}`).set(bearer(seeker));
    expect(withdrawn.body.status).toBe('withdrawn');
    expect((await request(app).put(`/employer/applications/${apply.body.id}`).set(bearer(employer)).send({ status: 'hired' })).status).toBe(400);
  });

  test('editing an approved job sends it back for review; closing hides it', async () => {
    const employer = await as.employer();
    const edited = await request(app).put(`/employer/jobs/${jobId}`).set(bearer(employer)).send(jobBody({ title: 'Senior Support Engineer' }));
    expect(edited.body.status).toBe('pending');
    await request(app).put(`/admin/jobs/${jobId}/status`).set(bearer(await as.admin())).send({ status: 'approved' });
    await request(app).post(`/employer/jobs/${jobId}/close`).set(bearer(employer));
    expect((await request(app).get(`/jobs/${jobId}`)).status).toBe(404);
  });

  test('validation: salary range, category and past deadlines', async () => {
    const employer = await as.employer();
    expect((await post('/employer/jobs', jobBody({ salaryMin: 90000, salaryMax: 10000 }), employer)).status).toBe(400);
    expect((await post('/employer/jobs', jobBody({ categoryId: 999 }), employer)).status).toBe(400);
    expect((await post('/employer/jobs', jobBody({ deadline: '2001-01-01' }), employer)).status).toBe(400);
  });
});

describe('public search', () => {
  test('filters by category, type, location, salary and text; featured jobs come first', async () => {
    const all = (await request(app).get('/jobs').query({ limit: 50 })).body;
    expect(all.items[0].isFeatured).toBe(true);
    expect(all.items.every((j) => j.status === 'approved')).toBe(true);

    const tech = (await request(app).get('/jobs').query({ category: 'technology' })).body.items;
    expect(tech.length).toBeGreaterThan(0);
    expect(tech.every((j) => j.category.slug === 'technology')).toBe(true);

    const intern = (await request(app).get('/jobs').query({ type: 'internship' })).body.items;
    expect(intern.map((j) => j.title)).toContain('Frontend Intern');
    expect((await request(app).get('/jobs').query({ location: 'gilgit' })).body.items.length).toBeGreaterThan(0);
    expect((await request(app).get('/jobs').query({ minSalary: 200000 })).body.items.every((j) => j.salaryMax >= 200000)).toBe(true);
    expect((await request(app).get('/jobs').query({ q: 'figma' })).body.items.map((j) => j.title)).toContain('Graphic and UI Designer');
  });

  test('paginates', async () => {
    const page = (await request(app).get('/jobs').query({ limit: 5, page: 2 })).body;
    expect(page.items.length).toBeLessThanOrEqual(5);
    expect(page.page).toBe(2);
    expect(page.pages).toBeGreaterThanOrEqual(2);
  });

  test('treats search input as data (SQL injection attempt)', async () => {
    const res = await request(app).get('/jobs').query({ q: "' OR 1=1; DROP TABLE jobs; --" });
    expect(res.status).toBe(200);
    expect(res.body.items).toEqual([]);
    expect((await request(app).get('/jobs')).body.total).toBeGreaterThan(0);
  });

  test('rejects an invalid type filter', async () => {
    expect((await request(app).get('/jobs').query({ type: 'spaceship' })).status).toBe(400);
  });
});

describe('saved jobs + featuring', () => {
  test('save, list and remove (seekers only)', async () => {
    const seeker = await as.seeker();
    const added = await post('/saved-jobs', { jobId: 1 }, seeker);
    expect(added.body.map((s) => s.jobId)).toContain(1);
    expect((await post('/saved-jobs', { jobId: 9999 }, seeker)).status).toBe(404);
    const removed = await request(app).delete('/saved-jobs/1').set(bearer(seeker));
    expect(removed.body.map((s) => s.jobId)).not.toContain(1);
  });

  test('employers can feature an approved job with a mock payment', async () => {
    const employer = await as.employer();
    const card = { cardName: 'Sara Malik', cardNumber: '4242 4242 4242 4242', expiry: '12/30', cvc: '123' };
    expect((await post('/employer/jobs/2/feature', { ...card, cardNumber: '4242424242420000' }, employer)).status).toBe(402);
    const ok = await post('/employer/jobs/2/feature', card, employer);
    expect(ok.status).toBe(201);
    expect(ok.body.job.isFeatured).toBe(true);
    expect(JSON.stringify(ok.body)).not.toContain('4242424242424242');
    expect((await post('/employer/jobs/5/feature', card, employer)).status).toBe(400); // pending job
  });
});

describe('admin panel', () => {
  test('stats, users list and search', async () => {
    const admin = await as.admin();
    const stats = (await request(app).get('/admin/stats').set(bearer(admin))).body;
    expect(stats.users.admin).toBe(1);
    expect(stats.jobs.total).toBeGreaterThan(5);
    const users = (await request(app).get('/admin/users').set(bearer(admin)).query({ q: 'seeker@' })).body;
    expect(users.map((u) => u.email)).toContain(DEMO.seeker.email);
    expect(JSON.stringify(users)).not.toContain('passwordHash');
  });

  test('blocking a user stops login AND existing tokens immediately; admins cannot be blocked', async () => {
    const admin = await as.admin();
    const victim = (await post('/users', { name: 'Bad Actor', email: 'bad@example.com', password: 'Secret123', role: 'seeker' })).body.user;
    const token = await login('bad@example.com', 'Secret123');
    expect((await request(app).get('/profile').set(bearer(token))).status).toBe(200);

    expect((await request(app).put(`/admin/users/${victim.id}/status`).set(bearer(admin)).send({ status: 'blocked' })).status).toBe(200);
    expect((await request(app).get('/profile').set(bearer(token))).status).toBe(403);
    expect((await post('/login', { email: 'bad@example.com', password: 'Secret123' })).status).toBe(403);

    await request(app).put(`/admin/users/${victim.id}/status`).set(bearer(admin)).send({ status: 'active' });
    expect((await request(app).get('/profile').set(bearer(token))).status).toBe(200);

    const adminUser = (await request(app).get('/admin/users').set(bearer(admin)).query({ role: 'admin' })).body[0];
    expect((await request(app).put(`/admin/users/${adminUser.id}/status`).set(bearer(admin)).send({ status: 'blocked' })).status).toBe(403);
  });

  test('deleting a user removes their data; categories are managed and protected', async () => {
    const admin = await as.admin();
    const victim = (await post('/users', { name: 'Temp User', email: 'temp@example.com', password: 'Secret123', role: 'seeker' })).body.user;
    expect((await request(app).delete(`/admin/users/${victim.id}`).set(bearer(admin))).status).toBe(204);
    expect((await post('/login', { email: 'temp@example.com', password: 'Secret123' })).status).toBe(401);

    const cat = await post('/admin/categories', { name: 'Legal & Compliance' }, admin);
    expect(cat.body.slug).toBe('legal-and-compliance');
    expect((await post('/admin/categories', { name: 'Legal and Compliance' }, admin)).status).toBe(409);
    expect((await request(app).delete('/admin/categories/1').set(bearer(admin))).status).toBe(409); // Technology has jobs
    expect((await request(app).delete(`/admin/categories/${cat.body.id}`).set(bearer(admin))).status).toBe(204);
  });

  test('CSV export neutralises spreadsheet formulas and every admin action is audited', async () => {
    const admin = await as.admin();
    await post('/users', { name: '=HYPERLINK("http://evil")', email: 'csv@example.com', password: 'Secret123', role: 'seeker' });
    const csvToken = await login('csv@example.com', 'Secret123');
    await post('/applications', { jobId: 1, coverLetter: 'I would love this role and have the skills.' }, csvToken);

    const res = await request(app).get('/admin/applications.csv').set(bearer(admin));
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    expect(res.text).toContain(`"'=HYPERLINK(`);
    expect(res.text.split('\r\n')[0]).toContain('Application ID');

    const audit = (await request(app).get('/admin/audit').set(bearer(admin))).body;
    expect(audit.map((a) => a.action)).toEqual(expect.arrayContaining(['job.approve', 'user.block', 'user.delete', 'category.create', 'applications.export']));
    expect(audit[0].adminName).toBe('Site Admin');
  });
});

describe('hardening', () => {
  test('security headers, no framework banner, clean errors', async () => {
    const res = await request(app).get('/ping');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect((await request(app).post('/login').set('Content-Type', 'application/json').send('{oops')).status).toBe(400);
    expect((await request(app).get('/nope')).status).toBe(404);
  });
});
