-- V2: households, members, snapshots, snapshot_entries

create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table public.household_members (
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (household_id, user_id)
);

-- IDs are generated on the client (UUID), so no default here.
create table public.snapshots (
  id uuid primary key,
  household_id uuid not null references public.households(id) on delete cascade,
  year integer not null,
  month integer not null check (month between 1 and 12),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (household_id, year, month)
);

create table public.snapshot_entries (
  id uuid primary key,
  snapshot_id uuid not null references public.snapshots(id) on delete cascade,
  category text not null,
  owner text not null,
  amount bigint not null,
  unique (snapshot_id, category, owner)
);

create index household_members_user_id_idx on public.household_members (user_id);
create index snapshot_entries_snapshot_id_idx on public.snapshot_entries (snapshot_id);
