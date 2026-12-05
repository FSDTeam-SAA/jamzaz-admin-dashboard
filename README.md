# TrendBurst Admin

The admin panel for TrendBurst: a separate Next.js app from the public website (`jamzaz-frontend`). Both apps use the same API (`jamzaz-backend`).

Built with Next.js 16, TypeScript, Tailwind CSS 4, React Query, Recharts.

## Setup

1. Start the backend first (see `jamzaz-backend/README.md`) and create an admin account with `npm run seed:admin` there. Admin accounts cannot sign up.
2. Make sure the backend's `CLIENT_URL` includes this app's address (`http://localhost:3001`).
3. In this folder:

```bash
cp .env.example .env
npm install
npm run dev
```

4. Open http://localhost:3001 and sign in with the admin account.

## Environment

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | API base URL including `/api`, e.g. `http://localhost:4000/api` |
| `NEXT_PUBLIC_SITE_URL` | Public website, for the "Back to website" links. Optional. |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on port 3001 |
| `npm run build` | Production build (type-checks too) |
| `npm start` | Serve the production build on port 3001 |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check only |

## Pages

| Path | Page |
|---|---|
| `/dashboard` | Overview: stats, revenue trend, users chart, recent activity |
| `/users` | User management: search, plan filter, ban / unban |
| `/products` | Product management: search, filters, edit |
| `/subscription` | Subscriptions: search, plan and status filters |
| `/profile` | Admin's own details and password |
| `/login`, `/forgot-password`, `/verify-otp`, `/reset-password` | Sign in and password reset (no sign-up) |

## How sign-in works

- The API sets the session in httpOnly cookies. `src/proxy.ts` sends visitors without a session cookie to `/login`. Every page except the auth pages needs a session.
- `AuthGuard` only shows the panel to accounts with the `admin` role. A non-admin who signs in here is signed out again. A non-admin who already has a website session sees a "No admin access" screen.
- The API checks the admin role on every request. The UI checks are for convenience, not security.
- **Shared session:** locally, cookies are shared across ports on `localhost`, so the website and this app share one session. Signing out in one signs out the other.
- **Production:** host the apps under one parent domain, e.g. `trendburst.com` and `admin.trendburst.com`. Set the API's `COOKIE_DOMAIN=.trendburst.com` and add both origins to `CLIENT_URL`.

## Structure

```
src/
  app/(admin)/       panel pages (layout wraps them in AdminShell + AuthGuard)
  app/(auth)/        sign-in and password-reset pages
  components/        dashboard/admin (page sections), layout (shell, sidebar, header), ui, shared
  hooks/             useAuth, useAdmin (React Query)
  services/          API calls (auth, admin)
  lib/               api client (auto refresh on 401), auth-flow, format helpers
  types/             API types
```
