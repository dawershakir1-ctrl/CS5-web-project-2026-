const { addDays } = require('../../domain/user');

const DEMO = {
  seeker: { name: 'Ayesha Khan', email: 'seeker@hireway.dev', password: 'Seeker@12345' },
  seeker2: { name: 'Hamza Ali', email: 'seeker2@hireway.dev', password: 'Seeker@12345' },
  employer: { name: 'Sara Malik', email: 'employer@hireway.dev', password: 'Employer@12345' },
};

const CATEGORIES = ['Technology', 'Design', 'Marketing', 'Sales', 'Education', 'Healthcare', 'Finance', 'Customer Support'];
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const COMPANIES = [
  { email: 'employer@hireway.dev', owner: 'Sara Malik', name: 'TechNova Pakistan', location: 'Islamabad', website: 'https://example.com/technova', about: 'A product studio building web and mobile apps for regional startups.' },
  { email: 'employer2@hireway.dev', owner: 'Imran Shah', name: 'Summit Education Trust', location: 'Gilgit', website: 'https://example.com/summit', about: 'A community school network focused on quality teaching in the northern areas.' },
  { email: 'employer3@hireway.dev', owner: 'Nida Rauf', name: 'BrandBoost Media', location: 'Lahore', website: 'https://example.com/brandboost', about: 'A creative agency helping local brands grow online.' },
];

// [company index, title, category, type, location, min, max, status, featured, deadline offset (days), description]
const JOBS = [
  [0, 'React Developer', 'Technology', 'full-time', 'Islamabad', 120000, 180000, 'approved', true, null, 'Build reusable components and clean interfaces for our client products. You will work with REST APIs, Redux and a friendly senior team that reviews code together.'],
  [0, 'Node.js Backend Engineer', 'Technology', 'full-time', 'Islamabad', 150000, 220000, 'approved', false, null, 'Design secure REST APIs with Express and PostgreSQL, write automated tests and help us keep services fast and reliable as we grow.'],
  [0, 'QA Tester', 'Technology', 'contract', 'Remote', 80000, 110000, 'approved', false, null, 'Plan and run manual and automated tests (Jest, Cypress) across web projects. Clear bug reports and curiosity matter more than years of experience.'],
  [0, 'Frontend Intern', 'Technology', 'internship', 'Remote', 30000, 40000, 'approved', false, 25, 'A paid three-month internship for students who know HTML, CSS and JavaScript and want to learn React with a mentor.'],
  [0, 'DevOps Engineer', 'Technology', 'full-time', 'Islamabad', 170000, 240000, 'pending', false, null, 'Own our CI/CD pipelines, containers and monitoring so the team can ship safely every day.'],
  [1, 'Primary School Teacher', 'Education', 'full-time', 'Gilgit', 55000, 70000, 'approved', false, null, 'Teach grades 1 to 3 in a growing community school. Training, a supportive staff room and a clear path to senior teaching roles.'],
  [1, 'Online Math Tutor', 'Education', 'part-time', 'Remote', 25000, 40000, 'approved', false, null, 'Tutor high-school students in small online groups during the evenings. Strong math skills and patience are all you need to start.'],
  [1, 'Admissions Coordinator', 'Customer Support', 'full-time', 'Gilgit', 45000, 60000, 'approved', false, 40, 'Be the friendly first contact for parents: answer questions, manage applications and keep our admissions records tidy.'],
  [2, 'Digital Marketing Executive', 'Marketing', 'full-time', 'Lahore', 70000, 95000, 'approved', true, null, 'Plan social campaigns, manage ad budgets and report on results for a mix of local brands. Creative thinkers with a love of data are welcome.'],
  [2, 'Graphic and UI Designer', 'Design', 'full-time', 'Lahore', 90000, 130000, 'approved', false, null, 'Design brand material and clean interfaces in Figma. A small portfolio is required and mentoring from our art director is included.'],
  [2, 'Sales Representative', 'Sales', 'full-time', 'Karachi', 60000, 100000, 'approved', false, null, 'Meet business owners, present our services and grow long-term accounts. Base salary plus commission with a clear target structure.'],
  [2, 'Content Writer', 'Marketing', 'part-time', 'Remote', 35000, 50000, 'approved', false, null, 'Write blog posts, product pages and social captions in clear English. Flexible hours, a steady monthly workload.'],
];

async function seed(ds, hasher, { demo = false, adminEmail, adminPassword } = {}) {
  const users = ds.getRepository('User');
  const categories = ds.getRepository('Category');

  if ((await categories.count()) === 0) {
    await categories.save(CATEGORIES.map((name) => categories.create({ name, slug: slugify(name) })));
  }

  if (adminEmail && adminPassword && !(await users.findOneBy({ email: adminEmail.toLowerCase() }))) {
    await users.save(users.create({ name: 'Site Admin', email: adminEmail.toLowerCase(), passwordHash: await hasher.hash(adminPassword), role: 'admin' }));
  }
  if (!demo || (await users.findOneBy({ email: DEMO.seeker.email }))) return;

  const make = async (name, email, password, role, extra = {}) =>
    users.save(users.create({ name, email, passwordHash: await hasher.hash(password), role, ...extra }));

  const seeker = await make(DEMO.seeker.name, DEMO.seeker.email, DEMO.seeker.password, 'seeker', {
    headline: 'Junior web developer', skills: 'React, JavaScript, Node.js, SQL', location: 'Islamabad',
    bio: 'Computer science student who loves building clean, useful web apps.', resumeUrl: 'https://example.com/ayesha-cv',
  });
  const seeker2 = await make(DEMO.seeker2.name, DEMO.seeker2.email, DEMO.seeker2.password, 'seeker', { headline: 'Graphic designer', skills: 'Figma, Photoshop', location: 'Lahore' });

  const companies = ds.getRepository('Company');
  const owners = [];
  const cats = Object.fromEntries((await categories.find()).map((c) => [c.name, c.id]));
  for (const c of COMPANIES) {
    const owner = await make(c.owner, c.email, DEMO.employer.password, 'employer');
    owners.push(await companies.save(companies.create({ ownerId: owner.id, name: c.name, website: c.website, location: c.location, about: c.about })));
  }

  const jobsRepo = ds.getRepository('Job');
  const jobs = [];
  for (const [ci, title, cat, type, location, min, max, status, featured, dl, description] of JOBS) {
    jobs.push(await jobsRepo.save(jobsRepo.create({
      title, description, type, location, salaryMin: min, salaryMax: max, status, companyId: owners[ci].id, categoryId: cats[cat],
      featuredUntil: featured ? addDays(20) : null, deadline: dl ? addDays(dl) : null,
    })));
  }

  const apps = ds.getRepository('Application');
  const byTitle = (t) => jobs.find((j) => j.title === t);
  const cover = 'I am excited about this role and believe my skills and enthusiasm would be a good fit for your team.';
  await apps.save([
    apps.create({ jobId: byTitle('React Developer').id, seekerId: seeker.id, coverLetter: cover, status: 'shortlisted', employerNote: 'Strong portfolio. Schedule a call.' }),
    apps.create({ jobId: byTitle('Digital Marketing Executive').id, seekerId: seeker.id, coverLetter: cover, status: 'applied' }),
    apps.create({ jobId: byTitle('Graphic and UI Designer').id, seekerId: seeker.id, coverLetter: cover, status: 'interview' }),
    apps.create({ jobId: byTitle('React Developer').id, seekerId: seeker2.id, coverLetter: cover, status: 'applied' }),
  ]);
  const saved = ds.getRepository('SavedJob');
  await saved.save(saved.create({ userId: seeker.id, jobId: byTitle('Node.js Backend Engineer').id }));

  const notes = ds.getRepository('Notification');
  await notes.save([
    notes.create({ userId: seeker.id, message: 'Your application for "React Developer" at TechNova Pakistan is now shortlisted', link: '/applications' }),
    notes.create({ userId: seeker.id, message: 'Your application for "Graphic and UI Designer" at BrandBoost Media is now interview', link: '/applications' }),
    notes.create({ userId: owners[0].ownerId, message: 'Ayesha Khan applied for "React Developer"', link: `/employer/jobs/${byTitle('React Developer').id}/applicants` }),
  ]);
}
module.exports = { seed, DEMO };
