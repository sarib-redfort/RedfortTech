# redforttech-com

Hosting: redforttech.com (WHMCS Product #28)

**Repository:** `redfort/hosting/redforttech-com`

## Environments

| Environment | Branch | URL | Auto-Deploy |
|------------|--------|-----|-------------|
| **Production** | `main` | *(20i/StackCP hosting)* | On merge via CI/CD rsync |

## Branch Strategy

```
feature/* ──→ main (via Merge Request only)
                │
                ▼
           Production ──→ Needs approval from Shahrukh or Tayyab
```

## How to Make Changes

### 1. Clone the Repository
```bash
git clone ssh://git@gitlab.redfort360.com:2222/redfort/hosting/redforttech-com.git
cd redforttech-com
```

### 2. Create a Feature Branch
```bash
git checkout -b feature/your-feature-name
```

### 3. Make Your Changes
- Write clean, tested code
- Follow existing code style and conventions
- Keep commits small and focused

### 4. Push and Create a Merge Request
```bash
git push origin feature/your-feature-name
```
Then create a **Merge Request** in GitLab targeting the appropriate branch.

### 5. Review & Approval Process

| Target Branch | Who Can Push Directly | Merge Request Required | Approvers |
|--------------|----------------------|----------------------|-----------|
| `develop` | Developers | No | - |
| `staging` | No one | Yes | **Nabeel** or **Ali Akbar** (1 required) |
| `main` (prod) | No one | Yes | **Shahrukh** or **Tayyab** (1 required) |

### 6. Merge Request Checklist
- [ ] Code follows project conventions
- [ ] Changes are tested locally
- [ ] All discussions are resolved
- [ ] Required approvals obtained
- [ ] CI pipeline passes (if configured)

## Access & Permissions

| Role | Users | Capabilities |
|------|-------|-------------|
| **Owner** | Shahrukh, Tayyab | Full access, approve production merges |
| **Maintainer** | Nabeel, Ali | Approve staging merges, manage branches |
| **Developer** | Waleed, Noman, Sarib, Shahzaib | Push to develop, create MRs |
| **Reporter** | Talal, Basit | View code, create issues |

## Important Rules

1. **Never push directly to `main`** - all production changes go through Merge Requests
2. **Never force-push** to protected branches (`main`, `staging`, `develop`)
3. **All MR discussions must be resolved** before merging
4. **Approvals reset on new pushes** - if you push new commits, approvals must be re-obtained
5. **Source branches are auto-deleted** after merge to keep the repo clean

## CI/CD Pipeline

This project uses GitLab CI/CD. The pipeline is defined in `.gitlab-ci.yml` (if present).
Deployments are triggered automatically on merge to the target branch.

## Need Help?

- Contact **Shahrukh** or **Tayyab** for production issues
- Contact **Nabeel** or **Ali** for staging/review questions
- Create an **Issue** in GitLab for bug reports or feature requests
