-- ============================================================
--  Nihongo Diary — keep the gifts a learner has received
--  Run in: Supabase Dashboard -> SQL Editor -> New query
--  Safe to run multiple times. Run on 2026-12-08 (Success).
--
--  Why: which gifts someone owns is worked out each time from their diaries
--  (lib/gifts.ts). That number can go down — a plan change (2 a day → 1),
--  a deleted diary, a different time zone, or new items added to the list —
--  and a gift they already wore would disappear. This table remembers every
--  gift once it has been given, so it is never taken back.
--
--  Who can write: only the server (service role). Learners can read their
--  own rows and nothing else; there is no insert/update/delete policy, so a
--  request from the browser cannot hand itself gifts.
--  Does not touch profiles, plan, billing or the usage counters.
-- ============================================================

create table if not exists public.gift_unlocks (
  user_id    uuid        not null references auth.users (id) on delete cascade,
  gift_id    text        not null,
  created_at timestamptz not null default now(),
  primary key (user_id, gift_id)
);

alter table public.gift_unlocks enable row level security;

drop policy if exists "Users can read their own gifts" on public.gift_unlocks;
create policy "Users can read their own gifts"
  on public.gift_unlocks for select
  to authenticated
  using (auth.uid() = user_id);

-- Check: should return 1 row (rowsecurity = true) and 1 policy.
select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename = 'gift_unlocks';
select policyname, cmd from pg_policies where schemaname = 'public' and tablename = 'gift_unlocks';
