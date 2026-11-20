# redforttech-com - redforttech.com

Redfort Technologies main corporate website. IT services, software development, and technology consulting company.

## Live URL

- **Production:** [https://redforttech.com](https://redforttech.com)

## Hosting

| Detail | Value |
|--------|-------|
| **Provider** | 20i (StackCP) |
| **Domain** | `redforttech.com` |
| **Deploy Method** | FTP mirror via `lftp` |
| **Staging URL** | `*.stackstaging.com` (if configured) |

## Go-live: replacing WordPress with the new site

The `develop` branch holds the finished new site: a React frontend in `frontend/` and a NestJS API in `backend/`. No development work is outstanding. The steps below are for the deployment team.

> **Do not merge to `main` before step 1 and step 2 are in place.** The current pipeline mirrors the repo root with `--delete`. It would delete WordPress, `wp-content/uploads` included, and upload source code instead of a built site.

### 1. Keep the media folder

Every image and PDF on the new site (3,774 files) loads from `https://redforttech.com/wp-content/uploads/`.

- Keep `wp-content/uploads/` on the server. The rest of WordPress can be removed.
- In the lftp mirror, add `--exclude wp-content/uploads/`. lftp neither uploads nor deletes excluded paths.
- To move the media elsewhere later, set `VITE_MEDIA_BASE` at build time. See `frontend/.env.example`.

### 2. Build the frontend and upload only `frontend/dist/`

```bash
cd frontend
npm ci
VITE_API_URL=https://<api-host>/api/v1 npm run build   # fails without VITE_API_URL
```

- Requires Node 20 or newer.
- Upload the **contents** of `frontend/dist/` to the web root. That is the mirror's source directory, not `./`.
- `dist/` includes `.htaccess`, which needs `mod_rewrite` and `mod_headers`. It serves the app for every page URL, returns 404 for missing media, and sets the cache and security headers. Tested on Apache 2.4.58.
- `VITE_API_URL` is compiled into the build. If the API address changes, rebuild.

### 3. Host the API

The NestJS API in `backend/` needs a long-running Node 20+ process. 20i's FTP deploy cannot provide one. `render.yaml` sets it up on Render.

- Build: `npm ci --include=dev && npx prisma generate && npx prisma migrate deploy && npm run build`
- Start: `npm run start:prod`
- Health check: `GET /api/v1/health`
- Environment variables (all listed in `backend/.env.example`):

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | Neon pooled connection string |
| `DIRECT_DATABASE_URL` | Same string with `-pooler` removed from the host (used by migrations) |
| `JWT_SECRET` | Long random string |
| `JWT_EXPIRES_IN` | e.g. `7d` |
| `PORT` | Port the host expects |
| `NODE_ENV` | `production` |
| `ALLOWED_ORIGINS` | `https://redforttech.com,https://www.redforttech.com` |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Media uploads from the admin CMS |

The public pages are static and do not need the API. The contact and quote forms post to it, and the admin CMS at `/admin` depends on it entirely.

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Hosting | 20i / StackCP |
| Server | PHP / Static HTML |
| CDN/DNS | Cloudflare |

## Repository Contents

- `.gitlab-ci.yml` - CI/CD pipeline
- `README.md` - This file
- Website source files (to be added via 20i or pushed to this repo)

## CI/CD Pipeline

Defined in `.gitlab-ci.yml` with one stage:

| Stage | Runner | Trigger | Action |
|-------|--------|---------|--------|
| **deploy** | `shell` runner | Push to `main` | FTP mirror to 20i hosting via `lftp` |

### Deploy process
```bash
lftp -e "mirror --reverse --delete --verbose
  --exclude .git/ --exclude .gitlab-ci.yml --exclude README.md
  ./ ${DEPLOY_PATH}; quit"
  -u ${DEPLOY_USER},${DEPLOY_PASSWORD} ${DEPLOY_HOST}
```

### Required CI/CD Variables

| Variable | Description |
|----------|-------------|
| `DEPLOY_USER` | FTP username for 20i hosting |
| `DEPLOY_PASSWORD` | FTP password |
| `DEPLOY_HOST` | FTP host (e.g., `ssh.stackcp.com`) |
| `DEPLOY_PATH` | Remote path (usually `/`) |


## Development Setup

```bash
git clone ssh://git@gitlab.redfort360.com:2222/redfort/hosting/redforttech-com.git
cd redforttech-com
# Edit files locally
# Push to main branch to trigger FTP deploy
```

**Note:** The deploy pipeline requires CI/CD variables (`DEPLOY_USER`, `DEPLOY_PASSWORD`, `DEPLOY_HOST`, `DEPLOY_PATH`) to be set in GitLab project settings. SSH connectivity to `ssh.stackcp.com` may require IP whitelisting in the 20i panel.

## Branch Strategy

| Branch | Purpose | Push Access | Merge Access |
|--------|---------|-------------|--------------|
| `main` | Production | No one (locked) | Maintainer+ (requires approval) |
| `staging` | Pre-production testing | Developers | Developers |
| `develop` | Active development | Developers | Developers |

### Workflow

```
feature/* ──→ develop ──→ staging ──→ main (production)
```

1. Create a feature branch from `develop`
2. Push changes and create a Merge Request to `develop`
3. After testing, merge `develop` into `staging`
4. After staging validation, create MR from `staging` to `main`
5. Production MRs require approval from **Shahrukh** or **Tayyab**

## Access & Permissions

| Role | Users | Capabilities |
|------|-------|-------------|
| **Owner** | Shahrukh, Tayyab | Full access, approve production merges |
| **Maintainer** | Nabeel, Ali Akbar | Approve staging merges, manage branches |
| **Developer** | Waleed, Noman, Sarib, Shahzaib | Push to develop, create MRs |
| **Reporter** | Talal, Basit | View code, create issues |

## Need Help?

- **Production issues:** Contact Shahrukh or Tayyab
- **Staging/review:** Contact Nabeel or Ali Akbar
- **Bug reports:** Create an Issue in GitLab