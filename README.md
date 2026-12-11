# Kasuna Wasundara portfolio

Two static apps in one pnpm workspace:

| App | What | Dev | Output |
| --- | --- | --- | --- |
| `apps/site` | Public portfolio (Home, Work, About, Qualifications) | `pnpm dev:site` (port 5173) | `apps/site/dist` |
| `apps/admin` | Login-gated studio to add, edit, delete and reorder works | `pnpm dev:admin` (port 5174) | `apps/admin/dist` |

`portfolio.html` is the original mockup, kept for reference.

## 1. Supabase (one time)
1. Create a free project at supabase.com.
2. SQL editor: run `supabase/migrations/0001_init.sql`, then `0002_seed.sql` (optional starter works).
3. Authentication > Users > Add user: email `blitzz@studio.example.com`, **auto confirm on**, and set your password there (never put it in code). Authentication > Providers > Email: turn **off** "Allow new users to sign up".
4. SQL editor: run `0003_make_admin.sql` so that user becomes an admin.
5. Copy `.env.example` to `.env.local` and fill in the project URL and anon key (Project Settings > API). The anon key is safe in the browser: row level security only lets admins write.
6. Sign in on the admin app with username `BlitzZ` (it maps to the email above; change `VITE_ADMIN_EMAIL_DOMAIN` if you used another domain).

Until `.env.local` has Supabase keys, the site shows the starter content from `packages/shared/src/seed.ts`.

## 2. Build and deploy
```
pnpm install
pnpm build
```
Upload the **contents** of `apps/site/dist` to your site host and `apps/admin/dist` to the admin host. Both folders include `404.html` (GitHub Pages) and `.htaccess` (Apache / InfinityFree) so deep links such as `/work` work. Nothing on the public site links to the admin.

Environment variables are baked in at build time, so build with `.env.local` filled in. Do not ship `VITE_MOCK_*` values: the local demo backend only runs in `pnpm dev`.

## Local demo of the dashboard (no Supabase)
`.env.local` with `VITE_MOCK_ADMIN=1` and `VITE_MOCK_PASSWORD=<something>` lets `pnpm dev:admin` run against browser storage. It is development only and stripped from production builds.

## Content to personalise
Project descriptions, clients, dates and images (edit in the dashboard), the toolkit list (`apps/site/src/components/Dock.tsx`), social links (`apps/site/src/components/Social.tsx`), and the About copy (`apps/site/src/routes/About.tsx`).