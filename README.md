# Asset Management

A household asset tracking app. Record your monthly balances (mutual funds, stocks, bonds, cash) per owner, then view the total, the breakdown, and the month-over-month trend. The same data is available on mobile (Expo) and on the web (Next.js), shared through Supabase.

> **Status (V2):** The mobile app and the web app both read and write a shared Supabase database (online only). Offline-first sync with PowerSync (V2.5) is next. See [docs/tasks.md](docs/tasks.md) for progress.

## Features

- **Dashboard:** total assets, month-over-month change, and breakdowns by category and by owner
- **Graph:** stacked bar chart of the last 6 months, plus a monthly diff table
- **Input:** enter the balances for any month. Saving a month that already exists overwrites it
- **Sign-in:** email and password (Supabase Auth). A household's members share the same data
- **Local data upload (mobile):** after the first sign-in, data saved on the device by V1 can be uploaded once. Months that already exist in the cloud are never overwritten

## Tech stack

| Area | Technology |
|---|---|
| Mobile | React Native, Expo (TypeScript), React Navigation |
| Web | Next.js (App Router), Recharts |
| Backend | Supabase (Postgres, Auth, Row Level Security) |
| Shared code | `packages/shared` (TypeScript source, no build step) |
| Monorepo | pnpm workspaces |
| CI | GitHub Actions (typecheck and tests on pull requests) |
| Planned sync | PowerSync (V2.5) |

## Architecture

```
Current (V2): online only
  [Expo app] ──┐
               ├── Supabase (Postgres, Auth, RLS)
  [Next.js]  ──┘

Planned (V2.5): offline-first
  [Expo app]  SQLite ──┐
                       ├── PowerSync ◀── Supabase Postgres (source of truth)
  [Next.js]   SQLite ──┘
```

Data access goes through the `SnapshotRepository` interface, so screens and hooks do not know where the data is stored. The implementation is chosen in one place per app and can be swapped (SQLite → Supabase → PowerSync). No ORM is used for now; see the policy in [docs/architecture.md](docs/architecture.md).

## Project structure

```
.
├── package.json            # pnpm workspace root (scripts: mobile, web, typecheck, test)
├── pnpm-workspace.yaml
├── .npmrc                  # node-linker=hoisted (Metro needs a flat node_modules)
├── .github/workflows/      # CI
├── apps/
│   ├── mobile/             # Expo (React Native) app
│   │   └── src/
│   │       ├── components/    # dashboard, graph and input components
│   │       ├── contexts/      # auth (Supabase session)
│   │       ├── hooks/         # data hooks (dashboard, chart, snapshots)
│   │       ├── repositories/  # SnapshotRepository setup (+ SQLite for local data)
│   │       ├── screens/       # Dashboard, Graph, Input, Login
│   │       └── services/      # one-time upload of local data
│   └── web/                # Next.js app: /, /graph, /input, /login
├── packages/
│   └── shared/             # types, categories, aggregation and diff logic, formatting,
│                           # SnapshotRepository interface, SupabaseSnapshotRepository
├── supabase/               # database migrations (schema and RLS policies)
└── docs/
    ├── architecture.md     # design and data model
    └── tasks.md            # implementation task list
```

## Getting started

### Prerequisites

- Node.js 22 or later
- pnpm (`corepack enable` picks the version pinned in `package.json`)
- A Supabase project with the migrations in `supabase/migrations/` applied (`supabase link`, then `supabase db push`)
- For mobile: iOS Simulator, Android Emulator, or the Expo Go app (signed in to an Expo account)

### Set up Supabase

1. Create a project and apply the migrations. They create `households`, `household_members`, `snapshots` and `snapshot_entries`, with RLS enabled on every table.
2. In Authentication, enable Email, create the users, then turn off public sign-ups.
3. Create a household and add the users to it (SQL Editor). Without a `household_members` row, a signed-in user cannot read or save anything.

### Run the apps

Install once from the repository root:

```bash
pnpm install
```

Mobile:

```bash
cp apps/mobile/.env.example apps/mobile/.env   # Supabase URL and anon (publishable) key
pnpm mobile                                     # then press i (iOS) or a (Android)
```

Web:

```bash
cp apps/web/.env.example apps/web/.env.local   # Supabase URL and anon (publishable) key
pnpm web                                        # http://localhost:3000
```

Restart the dev server after changing an env file.

### Checks

```bash
pnpm typecheck   # all workspaces
pnpm test        # unit tests of packages/shared (Node 22.6+)
```

The same two commands run in CI on every pull request to `main`.

> After the PowerSync migration (V2.5), the mobile app will need an Expo development build instead of Expo Go.

## Data model

```
households         id, name
household_members  household_id, user_id
snapshots          id (uuid), household_id, year, month, created_at, updated_at
                   UNIQUE(household_id, year, month)
snapshot_entries   id (uuid), snapshot_id, category, owner, amount
                   UNIQUE(snapshot_id, category, owner)    amount is in yen
```

- Categories: `mutual_fund`, `stock`, `bond`, `cash`
- Owners: `self`, `spouse`, `child`
- Row Level Security: only members of a household can read or write its rows

## Roadmap

| Version | Content | Status |
|---|---|---|
| V1 | Mobile app with local SQLite | Done |
| V2 | Supabase backend, authentication, Next.js web app (online only) | Implemented. Verifying that mobile and web share data |
| V2.5 | PowerSync for offline-first sync | Planned |
| V3 | Separate assets and liabilities, show net worth | Planned |
| V4 | Net worth projection | Planned |
| Integration | Connect with [stock-research-agent](https://github.com/katsuya0719/stock-research-agent) | Direction only, not designed yet |

### Integration with stock-research-agent

[stock-research-agent](https://github.com/katsuya0719/stock-research-agent) (a separate private repository) is a long-term stock research dashboard. For each stock code it fetches financials and prices from J-Quants and EDINET, computes metrics, scores a checklist, and writes versioned reports. It also tracks an investment thesis per stock and raises alerts when new filings break it.

The goal is to use it from this app: see the research and thesis alerts for the stocks you actually hold, next to your balances. Nothing is built yet. What is known:

- **Data gap:** this app only stores totals per category and owner, not individual holdings. Linking to the research agent requires recording holdings with a stock code, so the data model will need to change. When is not decided.
- **Repository layout is undecided:** either bring it in as another app of this monorepo, or keep the repositories separate and connect them through a shared Supabase database or an API.
- **Things to reconcile before merging the code:** the research agent runs on Postgres in Docker with Drizzle, while this app uses Supabase; it pins pnpm 10 and Node 20.19+, while this repo pins a newer pnpm and Node 22+.

The decision and the design will be recorded in [docs/architecture.md](docs/architecture.md) before any implementation starts.

## Privacy and security

- Your financial data is not stored in this repository. It lives in your own Supabase project, protected by Row Level Security on every table.
- Never commit `.env` files or a Supabase `service_role` / secret key. The anon (publishable) key is designed to be public, but only when RLS is enabled.
- Keep public sign-ups disabled in Supabase Auth, and add household members by hand.
- The SQLite database file from V1 (`asset_management.db`) lives on the device only. It is never stored in this repository.

## License

Not specified yet. Add a `LICENSE` file before accepting contributions.
