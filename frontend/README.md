# RedFort.Tech — Frontend

Public marketing site and admin CMS for RedFort.Tech, built with Vite, React 19,
TypeScript and Tailwind CSS 4.

## Prerequisites

- Node.js 20 or newer
- The API from `../backend` running locally

## Setup

```bash
npm install
cp .env.example .env
```

`.env` needs a single variable, and it must include the API's `/api/v1` prefix:

```
VITE_API_URL=http://localhost:5000/api/v1
```

## Commands

```bash
npm run dev       # dev server on http://localhost:3000
npm run build     # production bundle into dist/
npm run preview   # serve the production build locally
npm run lint      # type-check with tsc --noEmit
```

Start the API before the frontend — the public pages fetch their content on
load and fall back to placeholder copy when the API is unreachable.

## Structure

```
src/
  admin/       Admin CMS shell, views and form components
  components/  Shared UI and the public homepage sections
  context/     Router, CMS and per-section data providers
  data/        Static fallback copy used when the API is unavailable
  hooks/       Data loading and GSAP scroll animations
  pages/       Public routes, including dynamic detail pages
  utils/       Axios clients (public and authenticated) and auth storage
```

Routing is a lightweight path-based router in `context/RouterContext.tsx`
rather than React Router; `components/NextLink.tsx` and
`components/NextNavigation.ts` shim the `next/*` imports the pages were
originally written against.

Admin routes live under `/admin` and require a JWT, which is stored in
`localStorage` and attached by the `adminApi` Axios instance.

See `../SETUP.md` for full-stack setup, including database and media
configuration.
