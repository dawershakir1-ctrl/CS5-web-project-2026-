<<<<<<< HEAD
# Hireway: a job platform

Job seekers find and apply for jobs. Employers post jobs and manage applicants. An admin reviews every job,
manages users and sees what is happening on the site. Built from the Web Engineering lab manual (Weeks 1-14).

## Quick start (Node 18+)

**1. Backend** (PowerShell)
```
cd backend
npm install
copy .env.example .env
npm run dev
```
The default `.env` uses `DB_TYPE=sqljs`, so you need no database at all. Data is saved in `backend\data\hireway.sqlite`.
To use PostgreSQL instead, set `DB_TYPE=postgres` and `DATABASE_URL=postgres://postgres:YOUR_PASSWORD@localhost:5432/hireway`
(create the `hireway` database first, or run `docker compose up -d` from this folder). Tables are created by a migration on first start.

**2. Frontend** (second terminal)
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Demo accounts (development only)
| Role | Email | Password |
|---|---|---|
| Job seeker | seeker@hireway.dev | Seeker@12345 |
| Employer | employer@hireway.dev | Employer@12345 |
| Admin | admin@hireway.dev | Admin@12345 |

Two more employers (`employer2@hireway.dev`, `employer3@hireway.dev`) and a second seeker (`seeker2@hireway.dev`) use the same passwords.

## What each role can do
**Job seeker:** search with filters (keyword, category, type, location, minimum salary), save jobs, apply with a cover letter,
track each application (applied, shortlisted, interview, hired, rejected), withdraw, edit a profile with a completeness meter, get notifications.

**Employer:** company profile, post / edit / close / delete jobs, see applicants in a table, read cover letters and resume links,
shortlist / interview / hire / reject with a private note (the seeker is notified), pay (mock) to feature a job for 30 days.

**Admin** (`/admin`): overview with charts and a review queue, approve or reject jobs (the employer is notified), block / unblock / delete users,
manage categories, see all applications and export them as CSV, and read the audit log of every admin action.
New and edited jobs stay hidden until an admin approves them.

## Look and feel
The design follows a recruitment-site style: a thin dark top bar, a white navigation bar with a red "Search Jobs" button, a full-width
hero with a red strip below it, red accents and a dark footer. The hero uses a generated city skyline at dusk.
To use a real photo, put it at `frontend/public/hero.jpg` (no code changes needed).

## Security
- Passwords hashed with bcrypt (cost 12). Login compares a dummy hash for unknown emails, so timing reveals nothing.
- JWT (HS256, algorithm pinned, 2h). The user is re-loaded on every request, so **blocking a user or changing a role takes effect immediately**.
- Role-based access control on every route. Admin accounts cannot be created through the API: they are seeded from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
- Employers can only see and change their own jobs and applicants. Other people's records look like "not found".
- Zod validation on every input. Unknown fields are rejected (no `role: "admin"` injection). Resume and website links must be http(s).
- Parameterised queries only (TypeORM), covered by a test. Helmet headers, CORS limited to your frontend, 10 KB body limit.
- Rate limits: 300 requests per 15 minutes overall, 20 sign-in or sign-up attempts per 15 minutes.
- CSV export neutralises spreadsheet formulas. Card numbers are never stored, only the last four digits.
- Production refuses to start without a 32+ character `JWT_SECRET`.
- Known trade-off: the token lives in `localStorage` (simple, as in the labs). For stricter setups use an httpOnly cookie.

## Lab map
| Week | Where it lives |
|---|---|
| 1-2 ES6+ and advanced JS | Throughout: destructuring, arrow functions, classes, async/await, optional chaining, `map/filter/reduce`, `Promise.all` style loading |
| 3 Node + clean architecture | `backend/src/{domain,application,infra,routes}`, `/ping` |
| 4 PostgreSQL + TypeORM | `infra/db` (schemas + migration), `infra/repositories` (repository pattern) |
| 5 REST + JWT | `POST /users`, `POST /login`, protected `GET /profile`, role middleware |
| 6 Backend testing | `backend/tests`: Jest unit tests with mocked repositories, Supertest API tests (27 tests) |
| 7 React + hooks | `useState`, `useEffect`, `useRef` (login focus), `useOptimistic` (Save button), custom `useFetch` |
| 8 React Router | `App.jsx`: nested routes, `RoleRoute`, lazy-loaded `/for-employers` and `/for-seekers` |
| 9 Redux Toolkit | `src/store`: `configureStore`, slices, `createAsyncThunk` (auth, jobs, saved, notifications) |
| 10 TanStack Table | `DataTable.jsx`: search, sorting, pagination, used on every admin and employer table |
| 11-12 E-commerce style APIs and UI | Jobs with a Category relation, search + filters, saved jobs (the cart), featured-job payment |
| 13 Integration | Login wired to the API, protected routes per role, mock-payment checkout |
| 14 Testing + deployment | `frontend/src/__tests__` (React Testing Library), `frontend/cypress`, `render.yaml`, `frontend/vercel.json` |

## Tests
```
cd backend  && npm test       # 27 tests
cd frontend && npm test       # 11 tests
cd frontend && npm run e2e    # Cypress (downloads Cypress on first run; start API + frontend first)
```

## Deploy
- **API on Render:** push to GitHub, create a Blueprint from `render.yaml`, then set `CLIENT_ORIGIN`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
  Production does not seed demo users or sample jobs. Register an employer, post a job and approve it from the admin account.
- **Frontend on Vercel:** root directory `frontend`, environment variable `VITE_API_URL` = your Render URL. `vercel.json` handles SPA routing.
=======
# CS5-web-project-2026-
by dawer  
>>>>>>> 25bcd97d2c54d409e872df2921ccdcb13382740a
