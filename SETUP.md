# RedFort.Tech — Local Setup

This repository holds both halves of the site:

| Folder                | Stack                                   | Dev port |
| --------------------- | --------------------------------------- | -------- |
| `frontend`            | Vite + React 19 (public site + admin CMS) | 3000     |
| `backend`             | NestJS 11 + Prisma 7 + PostgreSQL (Neon) | 5000     |

The frontend here is identical to the standalone `Uzairmehmood123/redfort.tech`
repo, so this repo alone is enough to run everything.

## 1. Environment files

Both apps read a local `.env` that is git-ignored. Copy the examples and fill in
the real values (ask the team for the shared credentials):

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example       frontend/.env
```

`backend/.env` needs `DATABASE_URL`, `JWT_SECRET`, `PORT`,
`ALLOWED_ORIGINS`, and the three `CLOUDINARY_*` values — image uploads in the
CMS fail without the Cloudinary keys.

`frontend/.env` needs only `VITE_API_URL`, and it **must** include the
`/api/v1` prefix:

```
VITE_API_URL=http://localhost:5000/api/v1
```

`ALLOWED_ORIGINS` on the backend must list the frontend origin
(`http://localhost:3000`) or the browser will block every request via CORS.

## 2. Backend

```bash
cd backend
npm install
npx prisma generate        # generate the Prisma client
npx prisma migrate deploy  # apply migrations to the database
npm run prisma:seed        # create the admin user (skips if it exists)
npm run start:dev          # or: npm run build && npm run start:prod
```

- API root: <http://localhost:5000/api/v1>
- Swagger docs: <http://localhost:5000/api/docs>

Routes are split into `public/*` (open) and `admin/*` (JWT-protected).

## 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

The dev server reads its port from `VITE_DEV_PORT` in `frontend/.env`
(default 3000), so no port is hardcoded in `package.json`.

Start the backend first — the public pages fetch their content on load and fall
back to placeholder copy if the API is unreachable.

- Public site: <http://localhost:3000>
- Admin CMS: <http://localhost:3000/admin>

Default seeded admin login: `admin@example.com` / `Admin@123`.
Change this before any public deployment.

### Running both at once

From the repository root:

```bash
npm install          # once, for the root runner
npm run install:all  # once, installs both apps
npm run dev          # starts API and site together
```

Output is tagged `[api]` and `[web]`; Ctrl+C stops both.

## 4. Useful commands

```bash
# frontend
npm run lint     # tsc --noEmit, type-check only
npm run build    # production bundle into dist/

# backend
npm run build    # nest build into dist/
npm run lint
npx prisma migrate status
```

## 5. Before going live

These are not done yet and need a person to decide them.

**Rotate every shared credential.** The database URL, `JWT_SECRET` and the
Cloudinary API secret were distributed in a team chat, so treat all three as
compromised. Rotate the Neon password, generate a new Cloudinary API secret, and
replace `JWT_SECRET` with a long random value (`openssl rand -base64 48`).
Rotating `JWT_SECRET` invalidates existing admin sessions, which is intended.

**Change the seeded admin account.** `prisma/seed.ts` creates
`admin@example.com` with the password `Admin@123`. Anyone who reads the repo
knows it. Change the password (or create a real account and delete this one)
before the CMS is reachable from the internet.

**Set `NODE_ENV=production`.** This turns off the Swagger UI at `/api/docs`, so
the full API surface and schema are not published. Override with
`SWAGGER_ENABLED=true` only if you deliberately want the docs public.

**Set `ALLOWED_ORIGINS` to the real site origin** and drop the localhost
entries, so only the deployed frontend can call the API.

**Serve the frontend as static files.** `npm run build` emits `dist/`; host that
behind a CDN. `npm run dev` is a development server and should never face the
internet. Configure the host to rewrite unknown paths to `index.html` — routing
is client-side, so a deep link like `/case-studies/<id>` 404s otherwise.

**Run the API over HTTPS** behind your load balancer or reverse proxy. JWTs are
sent as bearer tokens and are readable in plain HTTP.

## Troubleshooting

**Every page shows placeholder text.** The backend isn't running, `VITE_API_URL`
is missing the `/api/v1` suffix, or the frontend origin isn't in
`ALLOWED_ORIGINS`.

**Uploads fail in the CMS.** The `CLOUDINARY_*` values are missing or wrong.

**The browser shows a different site than this app.** Port 3000 is a common
default, and this machine runs several other RedFort projects that also bind it
(`Redforttech.ai/redfortwebsit`, `rft360-app`). Windows lets more than one
process listen on `0.0.0.0:3000`, and which one answers a request is then
effectively random — you get another project's pages with no error anywhere.

Check who owns the port before debugging anything else:

```bash
netstat -ano | grep ":3000" | grep LISTEN     # more than one PID means a clash
powershell "Get-CimInstance Win32_Process -Filter \"ProcessId = <PID>\" | Select-Object CommandLine"
```

To sidestep it entirely, run this frontend on its own port and bind loopback
only, so a second server cannot quietly share it:

```bash
npx vite --port=3200 --strictPort --host=127.0.0.1
```

`--strictPort` makes Vite fail loudly instead of drifting to another port. Then
add that origin to the backend's `ALLOWED_ORIGINS` and browse it as
`http://localhost:3200`.

**CORS errors mentioning `127.0.0.1`.** `http://localhost:3200` and
`http://127.0.0.1:3200` are different origins to the browser, even though both
reach the same server. Whichever one you browse must appear verbatim in
`ALLOWED_ORIGINS`.

**Port 5000 is taken too, on this machine.** `Redforttech.ai/apps/api` binds
port 5000, so this backend cannot use its default there. The API silently fails
to bind and another project answers instead — which looks like this API
returning wrong data. The same `netstat` check above applies. Set a free port in
`backend/.env` and point the frontend at it:

```
# backend/.env
PORT=5055
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3200

# frontend/.env — must match, including the /api/v1 suffix
VITE_API_URL=http://localhost:5055/api/v1
```

This only affects local development on a machine already running the other
projects. On a clean server the defaults (5000 / 3000) are fine.
