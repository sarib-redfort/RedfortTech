# RedFort.Tech

Marketing site and content management system for RedFort.Tech.

```
redforttech/
├── package.json     root scripts that drive both apps
├── README.md
├── SETUP.md
├── frontend/        public site + admin CMS
└── backend/         REST API + database
```

| Folder     | Stack                                       | Dev port | Deploys as        |
| ---------- | ------------------------------------------- | -------- | ----------------- |
| `frontend` | Vite 6, React 19, TypeScript, Tailwind CSS 4 | 3000     | Static files      |
| `backend`  | NestJS 11, Prisma 7, PostgreSQL (Neon)       | 5000     | Node service      |

Verified on Node 24.16.0 (see `.nvmrc`); Node 20 or newer is supported.

**[SETUP.md](SETUP.md) has the full setup, environment variables, and the
pre-launch checklist. Read it before deploying.**

## Quick start

Run everything from the repository root:

```bash
# 1. Environment files (ask the team for the values)
cp backend/.env.example  backend/.env
cp frontend/.env.example frontend/.env

# 2. Install both apps
npm install          # root tooling
npm run install:all  # frontend + backend dependencies

# 3. Prepare the database
npm run db:generate
npm run db:migrate
npm run db:seed      # first run only; creates the admin account

# 4. Start both together
npm run dev
```

`npm run dev` runs the API and the site together, tagged `[api]` and `[web]`.
Stop both with Ctrl+C.

- Public site — <http://localhost:3000>
- Admin CMS — <http://localhost:3000/admin> (`admin@example.com` / `Admin@123`)
- API — <http://localhost:5000/api/v1>
- Swagger — <http://localhost:5000/api/docs>

### Ports

Three values have to agree, or the browser blocks the API call:

| Where | Setting | Default |
| ----- | ------- | ------- |
| `backend/.env` | `PORT` | 5000 |
| `backend/.env` | `ALLOWED_ORIGINS` must list the site origin | `http://localhost:3000` |
| `frontend/.env` | `VITE_DEV_PORT` | 3000 |
| `frontend/.env` | `VITE_API_URL` must point at the API, including `/api/v1` | `http://localhost:5000/api/v1` |

If another project already uses 3000 or 5000, change these four values together.
The dev server uses `strictPort`, so a clash fails immediately rather than
quietly moving to another port and breaking CORS.

### Root scripts

| Command                | Does                                        |
| ---------------------- | ------------------------------------------- |
| `npm run dev`          | Runs API and web together, colour-tagged    |
| `npm run dev:api`      | API only                                    |
| `npm run dev:web`      | Frontend only                               |
| `npm run build`        | Builds both for production                  |
| `npm run lint`         | Type-checks both                            |
| `npm run db:migrate`   | Applies pending migrations                  |
| `npm run db:status`    | Shows migration state                       |
| `npm run start`        | Runs the built API                          |

Each app also still works on its own (`cd backend && npm ci && npm run build`),
so the two can be built and deployed independently.

## Architecture

The frontend is a single-page app with **no server-side rendering**. It reads
all content from the backend at runtime and falls back to placeholder copy in
`src/data/content.ts` whenever the API is unreachable — so if pages look
generic, the API is the first thing to check.

The API namespaces every route under `/api/v1` and splits it in two:

- `public/*` — open, read-only, used by the marketing pages
- `admin/*` — JWT-protected, used by the CMS

Images are uploaded to Cloudinary; the database stores the resulting URL.

## Deploying

**Frontend.** `npm run build` emits `frontend/dist/`. Serve it as static files.
Because routing is client-side, the host **must** rewrite unknown paths to
`index.html` or deep links 404. Ready-made configs are included:

| Host             | File                          |
| ---------------- | ----------------------------- |
| Netlify          | `frontend/public/_redirects`  |
| Vercel           | `frontend/vercel.json`        |
| nginx            | `frontend/nginx.conf.example` |

`VITE_API_URL` is read at **build time**, not runtime — rebuild after changing
it, and make sure it includes the `/api/v1` suffix.

**Backend.** `npm run build` compiles to `backend/dist/`; run it with
`npm run start:prod`. Set `NODE_ENV=production` (this also disables the Swagger
UI), point `ALLOWED_ORIGINS` at the real frontend origin, and apply migrations
with `npx prisma migrate deploy` on each release.

Neither app serves the other, so they can be deployed independently.

## Before going live

`SETUP.md` §5 lists what still needs a decision. The critical ones: rotate the
database, JWT and Cloudinary credentials that were shared in team chat, and
change the seeded `admin@example.com` / `Admin@123` account.
