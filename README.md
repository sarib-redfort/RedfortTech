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