-- ============================================================
--  Nihongo Diary — close the self-service billing back door, add avatar
--  Run in: Supabase Dashboard -> SQL Editor -> New query
--  Safe to run multiple times. Run on 2026-12-05 (Success).
--
--  Why: profiles has "Users can update their own profile" (any column), and
--  usage_limits had insert/update policies for the owner. With the public
--  anon key and their own login, any signed-in learner could set their own
--  plan to 'pro' or reset their own daily counts from the browser.
--
--  ① plan + billing columns: only the server (service role — the Stripe and
--    RevenueCat webhooks) or the Dashboard can change them. A request made as
--    a signed-in user keeps the old values; a new row starts as 'free'.
--  ② usage_limits: no direct client writes. The counters only move through
--    the security-definer functions (try_use_correction, try_use_translation,
--    try_use_recheck, …), which bypass RLS as before. Reads stay.
--  ③ avatar: the learner's avatar (jsonb), shown to others — see lib/avatar.ts.
-- ============================================================

create or replace function public.protect_profile_billing()
returns trigger language plpgsql as $$
begin
  if current_user in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then
      new.plan := 'free';
      new.stripe_customer_id := null;
      new.stripe_subscription_id := null;
      new.billing_source := null;
      new.revenuecat_app_user_id := null;
    else
      new.plan := old.plan;
      new.stripe_customer_id := old.stripe_customer_id;
      new.stripe_subscription_id := old.stripe_subscription_id;
      new.billing_source := old.billing_source;
      new.revenuecat_app_user_id := old.revenuecat_app_user_id;
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists protect_profile_billing on public.profiles;
create trigger protect_profile_billing
  before insert or update on public.profiles
  for each row execute function public.protect_profile_billing();

drop policy if exists "Users insert own usage" on public.usage_limits;
drop policy if exists "Users update own usage" on public.usage_limits;

alter table public.profiles add column if not exists avatar jsonb;
notify pgrst, 'reload schema';
