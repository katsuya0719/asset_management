# apps/web

Next.js (App Router) web app. It reads and writes the same Supabase Postgres as the mobile app, through the shared `SupabaseSnapshotRepository` (`packages/shared`).

## Setup

```bash
cp apps/web/.env.example apps/web/.env.local   # fill in the Supabase URL and anon (publishable) key
pnpm install                                    # at the repo root
pnpm web                                        # http://localhost:3000
```

Sign in with a user that belongs to a household (`household_members`), the same as on mobile.

## Notes

- Everything is client-side: the Supabase session lives in the browser (localStorage) and data is fetched from Client Components. This matches V2.5, where the PowerSync Web SDK is browser-only.
- `packages/shared` ships TypeScript source (no build step), so it is listed in `transpilePackages` in `next.config.ts`.
- Pages: `/` (dashboard), `/graph`, `/input`, `/login`.
