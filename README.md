# GitPulse

Your GitHub activity, beautifully visualized. GitPulse is a GitHub analytics dashboard built with Next.js 14, NextAuth.js v5, Prisma, and Supabase. Sign in with GitHub to see language breakdowns, commit trends, a contribution heatmap, repository health, and a head-to-head developer comparison tool.

## Tech Stack

- **Framework:** Next.js 14 (App Router), TypeScript, React 18
- **Styling:** Tailwind CSS + `@tailwindcss/typography`
- **Auth:** NextAuth.js v5 (Auth.js) with the GitHub provider
- **Database:** PostgreSQL on Supabase (free tier), via Prisma ORM
- **GitHub Data:** GitHub REST API v3 + GraphQL API v4
- **Charts:** Recharts + `react-calendar-heatmap`
- **Deployment:** Vercel (free tier)

## Setup

### 1. Create a GitHub OAuth App

Go to [github.com/settings/developers](https://github.com/settings/developers) → **New OAuth App**.

- **Homepage URL:** `http://localhost:3000` (for local dev)
- **Authorization callback URL:** `http://localhost:3000/api/auth/callback/github`

> ⚠️ **The callback URL must match `NEXTAUTH_URL` exactly.** A mismatch here is the single most common cause of broken sign-in. If your app runs on a different port or domain, update both the OAuth app settings and `NEXTAUTH_URL` together.

Copy the **Client ID** and generate a **Client Secret**.

### 2. Create a Supabase project

Create a free project at [supabase.com](https://supabase.com). From **Project Settings → Database**, copy:

- The **pooled connection string** (port `6543`) → use for `DATABASE_URL`
- The **direct connection string** (port `5432`) → use for `DIRECT_URL`

The pooled connection is required for Prisma to work correctly in Vercel's serverless environment; the direct connection is required for running migrations.

### 3. Configure environment variables

Copy `.env.example` to `.env.local` and fill in every value:

```bash
cp .env.example .env.local
```

Generate a `NEXTAUTH_SECRET` with:

```bash
openssl rand -base64 32
```

### 4. Install dependencies and run migrations

```bash
npm install
npx prisma migrate dev --name init
```

### 5. Run the dev server

```bash
npm run dev
```

Visit `http://localhost:3000`.

## Deploying to Vercel

1. Push this repo to GitHub and import it into Vercel.
2. Add every variable from `.env.example` to the Vercel project's Environment Variables settings, using your production values.
3. Set `NEXTAUTH_URL` to your production URL (e.g. `https://gitpulse.vercel.app`).
4. In your GitHub OAuth App settings, add a **second** authorization callback URL pointing at `https://<your-vercel-domain>/api/auth/callback/github` (GitHub OAuth Apps only support one callback URL at a time per app in the basic flow, so update it to the production URL once you're ready to go live, or create a second OAuth App for production).
5. Set the build command to run migrations before building:
   ```
   npx prisma migrate deploy && npm run build
   ```
6. In Vercel Project Settings → General, set the **Node.js Version** to **20.x** to match local development.
7. Deploy.

## Notes on caching and rate limits

GitPulse caches GitHub API responses in Postgres via the `GitHubCache` table to avoid hitting GitHub's REST and GraphQL rate limits on every page load:

- `/api/github/stats` — cached 60 minutes
- `/api/github/repos` — cached 30 minutes
- `/api/github/contributions` — cached 60 minutes
- `/api/github/compare` — cached 30 minutes per target username

The **Refresh Data** button on the dashboard clears your cache and re-fetches fresh data from GitHub.

When paginating repositories, GitPulse stops early if `X-RateLimit-Remaining` drops below 100, to leave headroom for the other calls (languages, commit activity, contributions) made during the same request.

## Project Structure

```
gitpulse/
  app/                    # Next.js App Router pages and API routes
  components/             # UI, chart, and dashboard components
  lib/
    github/                # REST + GraphQL clients, types, data transformations
    cache/                 # Postgres-backed cache service
    auth/                  # NextAuth v5 configuration
  prisma/
    schema.prisma          # Database schema
  hooks/                  # Client-side data-fetching hooks
  middleware.ts           # Route protection for /dashboard and /compare
```

## License

MIT
