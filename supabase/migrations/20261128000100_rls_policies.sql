-- Row Level Security: only members of a household can read/write its data.

alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.snapshots enable row level security;
alter table public.snapshot_entries enable row level security;

-- Households the current user belongs to. SECURITY DEFINER avoids recursive
-- RLS evaluation when policies reference household_members.
create function public.my_household_ids()
returns setof uuid
language sql
stable
security definer
set search_path = public
as $$
  select household_id from public.household_members where user_id = auth.uid()
$$;

revoke all on function public.my_household_ids() from public, anon;
grant execute on function public.my_household_ids() to authenticated;

create policy "members can read their households"
  on public.households for select to authenticated
  using (id in (select public.my_household_ids()));

create policy "users can read their own membership"
  on public.household_members for select to authenticated
  using (user_id = auth.uid());

create policy "household members can access snapshots"
  on public.snapshots for all to authenticated
  using (household_id in (select public.my_household_ids()))
  with check (household_id in (select public.my_household_ids()));

create policy "household members can access snapshot entries"
  on public.snapshot_entries for all to authenticated
  using (
    snapshot_id in (
      select id from public.snapshots
      where household_id in (select public.my_household_ids())
    )
  )
  with check (
    snapshot_id in (
      select id from public.snapshots
      where household_id in (select public.my_household_ids())
    )
  );
