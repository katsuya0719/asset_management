# Asset Management

A household asset tracking app. Record your monthly balances (mutual funds, stocks, bonds, cash) per owner, then view the total, the breakdown, and the month-over-month trend.

Today the data lives in a local SQLite database on the device. The goal is to share it between the mobile app and a Next.js web app through Supabase, and then bring back offline-first behavior with PowerSync.

> **Status:** The mobile app (V1) works with local SQLite only. Supabase and the web app (V2), then PowerSync sync (V2.5), are planned. See [docs/tasks.md](docs/tasks.md).

## Features

- **Dashboard:** total assets, month-over-month change, and breakdowns by category and by owner
- **Graph:** stacked bar chart of the last 6 months, plus a monthly diff table
- **Input:** enter the balances for any month. Saving a month that already exists overwrites it

## Tech stack

| Area | Technology |
|---|---|
| Mobile | React Native, Expo (TypeScript) |
| Navigation | React Navigation (bottom tabs) |
| Local storage | expo-sqlite |
| Charts | react-native-gifted-charts |
| Planned backend | Supabase (Postgres, Auth) |
| Planned sync | PowerSync |
| Planned web app | Next.js |

## Architecture

```
Current (V1)
  [Expo app] ── expo-sqlite (on device)

Planned (V2): online only
  [Expo app] ──┐
               ├── Supabase (Postgres, Auth)
  [Next.js]  ──┘

Planned (V2.5): offline-first
  [Expo app]  SQLite ──┐
                       ├── PowerSync ◀── Supabase Postgres (source of truth)
  [Next.js]   SQLite ──┘
```

Details: [docs/architecture.md](docs/architecture.md)

## Project structure

```
.
├── package.json         # pnpm workspace root (pnpm-workspace.yaml)
├── apps/
│   ├── mobile/          # Expo (React Native) app
│   │   └── src/
│   │       ├── components/    # dashboard, graph and input components
│   │       ├── constants/     # UI colors
│   │       ├── hooks/         # data hooks (dashboard, chart, snapshots)
│   │       ├── navigation/    # bottom tab navigator
│   │       ├── repositories/  # SnapshotRepository implementations (Supabase, SQLite)
│   │       └── screens/       # Dashboard, Graph, Input, Login
│   └── web/             # Next.js app (planned, V2-7)
├── packages/
│   └── shared/          # code shared by mobile and web: types, categories,
│                        # aggregation and diff logic, formatting, repository interface
├── supabase/            # database migrations
└── docs/
    ├── architecture.md  # design and data model
    └── tasks.md         # implementation task list
```

## Getting started

### Prerequisites

- Node.js (LTS)
- iOS Simulator, Android Emulator, or the Expo Go app on a device

### Run the mobile app

Install from the repository root (pnpm installs every app and package of the workspace at once; requires pnpm, e.g. `corepack enable`):

```bash
pnpm install
cp apps/mobile/.env.example apps/mobile/.env   # then fill in your Supabase URL and anon key
pnpm mobile   # then press i (iOS) or a (Android)
```

### Checks

```bash
pnpm typecheck   # all workspaces
pnpm test        # unit tests of packages/shared (Node 22.6+)
```

The SQLite database file `asset_management.db` is created on the device the first time the app runs. It is never stored in this repository.

> After the PowerSync migration (V2.5), the app will need an Expo development build instead of Expo Go.

## Data model

```
snapshots (one row per month)
  id, year, month, created_at, updated_at      UNIQUE(year, month)

snapshot_entries (many rows per snapshot)
  id, snapshot_id, category, owner, amount     amount is in yen
```

- Categories: `mutual_fund`, `stock`, `bond`, `cash`
- Owners: `self`, `spouse`, `child`

## Roadmap

| Version | Content |
|---|---|
| V1 | Mobile app with local SQLite (current) |
| V2 | Supabase backend, authentication, Next.js web app (online only) |
| V2.5 | PowerSync for offline-first sync |
| V3 | Separate assets and liabilities, show net worth |
| V4 | Net worth projection |

## Privacy and security

- Your financial data is not stored in this repository. In V1 it stays on your device.
- From V2 on, data is stored in your own Supabase project. Row Level Security (RLS) must be enabled on every table.
- Never commit `.env` files or a Supabase `service_role` key. The `anon` key is designed to be public, but only when RLS is enabled.

## License

Not specified yet. Add a `LICENSE` file before accepting contributions.
