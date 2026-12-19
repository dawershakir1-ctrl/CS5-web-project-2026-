const { z } = require('zod');
const { JOB_TYPES, JOB_STATUSES, EMPLOYER_SETTABLE } = require('../domain/constants');
const { todayString } = require('../domain/user');

const text = (min, max, label) =>
  z.string({ required_error: `${label} is required` }).trim()
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must be at most ${max} characters`);
const nullableText = (max) => z.string().trim().max(max).transform((v) => (v === '' ? null : v)).nullable().optional();
// Only http(s) links: blocks javascript: URLs in resume and website fields.
const link = (label) => z.string().trim().max(300)
  .refine((v) => v === '' || /^https?:\/\/\S+$/i.test(v), `${label} must start with http:// or https://`)
  .transform((v) => (v === '' ? null : v)).nullable().optional();
const email = z.string().trim().toLowerCase().email('Enter a valid email address').max(160);
const id = z.coerce.number().int().positive();

// .strict() rejects unknown fields, so nobody can sneak in {"role":"admin"} (mass assignment).
const registerSchema = z.object({
  name: text(2, 80, 'Name'),
  email,
  password: z.string().min(8, 'Password must be at least 8 characters').max(72, 'Password must be at most 72 characters')
    .regex(/[A-Za-z]/, 'Password needs at least one letter').regex(/\d/, 'Password needs at least one number'),
  role: z.enum(['seeker', 'employer']).default('seeker'),
  companyName: z.string().trim().max(120).optional(),
}).strict().refine((d) => d.role !== 'employer' || (d.companyName && d.companyName.length >= 2), {
  message: 'Company name is required for employer accounts', path: ['companyName'],
});

const loginSchema = z.object({ email: z.string().trim().toLowerCase().max(160), password: z.string().min(1, 'Password is required').max(72) }).strict();

const profileSchema = z.object({
  name: text(2, 80, 'Name').optional(),
  headline: nullableText(120), bio: nullableText(2000), skills: nullableText(300), location: nullableText(100),
  phone: z.string().trim().refine((v) => v === '' || /^[+\d\s()-]{6,30}$/.test(v), 'Enter a valid phone number').transform((v) => (v === '' ? null : v)).nullable().optional(),
  resumeUrl: link('Resume link'),
}).strict();

const companySchema = z.object({
  name: text(2, 120, 'Company name').optional(), website: link('Website'), location: nullableText(100), about: nullableText(2000),
}).strict();

const salary = z.coerce.number().int().min(0).max(100000000).nullable().optional();
const jobSchema = z.object({
  title: text(3, 140, 'Title'),
  description: text(30, 5000, 'Description'),
  categoryId: id,
  type: z.enum(JOB_TYPES),
  location: text(2, 100, 'Location'),
  salaryMin: salary,
  salaryMax: salary,
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Deadline must be a date').refine((d) => d >= todayString(), 'Deadline cannot be in the past').nullable().optional(),
}).strict().refine((d) => d.salaryMin == null || d.salaryMax == null || d.salaryMax >= d.salaryMin, {
  message: 'Maximum salary must be at least the minimum', path: ['salaryMax'],
});

const jobsQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().max(60).optional(),
  type: z.enum(JOB_TYPES).optional(),
  location: z.string().trim().max(100).optional(),
  minSalary: z.coerce.number().int().min(0).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

const applySchema = z.object({ jobId: id, coverLetter: text(20, 3000, 'Cover letter') }).strict();
const savedSchema = z.object({ jobId: id }).strict();
const applicationStatusSchema = z.object({ status: z.enum(EMPLOYER_SETTABLE), note: nullableText(500) }).strict();

const adminUsersQuery = z.object({ q: z.string().trim().max(100).optional(), role: z.enum(['seeker', 'employer', 'admin']).optional() });
const adminJobsQuery = z.object({ q: z.string().trim().max(100).optional(), status: z.enum(JOB_STATUSES).optional() });
const userStatusSchema = z.object({ status: z.enum(['active', 'blocked']) }).strict();
const jobModerationSchema = z.object({ status: z.enum(['approved', 'rejected']), reason: nullableText(200) }).strict();
const categorySchema = z.object({ name: text(2, 60, 'Category name') }).strict();

const checkoutSchema = z.object({
  cardName: text(2, 80, 'Name on card'),
  cardNumber: z.string().transform((s) => s.replace(/[\s-]/g, '')).pipe(z.string().regex(/^\d{16}$/, 'Card number must have 16 digits')),
  expiry: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Expiry must look like MM/YY'),
  cvc: z.string().regex(/^\d{3,4}$/, 'CVC must have 3 or 4 digits'),
}).strict();

module.exports = {
  registerSchema, loginSchema, profileSchema, companySchema, jobSchema, jobsQuerySchema, applySchema, savedSchema,
  applicationStatusSchema, adminUsersQuery, adminJobsQuery, userStatusSchema, jobModerationSchema, categorySchema, checkoutSchema,
};
