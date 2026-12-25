-- The Masala Maze: one reward per internet address (IP), for the whole festival.
-- NOT APPLIED YET. Run once on the game's own project (bhumi-spice-game) when the new game goes live.
-- The address itself is never stored, only a salted hash of it. Home and mobile IPv6 lines are
-- compared by their /64 network, because one phone changes the second half of its address all the time.
create table if not exists public.reward_claims (
  who bytea not null,                  -- salted hash of the network address
  test boolean not null default false,
  game uuid not null,
  claimed_at timestamptz not null default now(),
  primary key (who, test)
);
create table if not exists public.claim_salt (one boolean primary key default true check (one), salt text not null);
insert into public.claim_salt (salt) values (gen_random_uuid()::text || gen_random_uuid()::text) on conflict do nothing;
alter table public.reward_claims enable row level security;
alter table public.claim_salt enable row level security;
revoke all on public.reward_claims, public.claim_salt from public, anon, authenticated;

-- 'ok'   = this address had no reward before (or the same game is asking again after a lost reply)
-- 'used' = a reward was already given to this address
-- 'none' = the address could not be read; the game then falls back to its one-per-phone rule
create or replace function public.claim(g uuid, t boolean default false) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare h json; ip inet; w bytea; owner uuid;
begin
  if g is null then return 'none'; end if;
  begin
    h := nullif(current_setting('request.headers', true), '')::json;
    ip := pg_catalog.btrim(coalesce(h->>'cf-connecting-ip', pg_catalog.split_part(h->>'x-forwarded-for', ',', 1)))::inet;
  exception when others then return 'none'; end;
  if ip is null then return 'none'; end if;
  if pg_catalog.family(ip) = 6 then ip := pg_catalog.network(pg_catalog.set_masklen(ip, 64)); end if;
  select pg_catalog.sha256(pg_catalog.convert_to(s.salt || ip::text, 'UTF8')) into w from public.claim_salt s;
  insert into public.reward_claims (who, test, game) values (w, coalesce(t, false), g) on conflict (who, test) do nothing;
  select c.game into owner from public.reward_claims c where c.who = w and c.test = coalesce(t, false);
  return case when owner = g then 'ok' else 'used' end;
end $$;
revoke all on function public.claim(uuid, boolean) from public, anon, authenticated;
grant execute on function public.claim(uuid, boolean) to anon;
