-- The Masala Maze (Spice of Bharuch 6.0): anonymous play counts.
-- The tables are closed to everyone. The website can only call track() to record a game,
-- and stats() to read totals, which needs the private key whose hash is in game_key.
create table if not exists public.games (
  id uuid primary key,
  phone uuid not null,                 -- random number made on the phone, not a phone number
  opened_at timestamptz not null default now(),
  started_at timestamptz, done_at timestamptz, claimed_at timestamptz,
  seen_at timestamptz not null default now(),
  lang text, dev text,
  steps jsonb not null default '[]',   -- [question, right 0/1, milliseconds] per stop
  picks jsonb,                         -- buildings tapped at the last stop
  test boolean not null default false
);
create index if not exists games_phone on public.games (phone);
create table if not exists public.game_key (hash bytea primary key);
alter table public.games enable row level security;
alter table public.game_key enable row level security;
revoke all on public.games, public.game_key from anon, authenticated;

create or replace function public.track(e jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare st jsonb; pk jsonb;
  ago constant text[] := array['o','b','f','c']; t timestamptz[] := '{}'; k text; v numeric;
begin
  if pg_catalog.length(e::text) > 1500 then raise exception 'too big'; end if;
  if (select reltuples from pg_catalog.pg_class where oid = 'public.games'::regclass) > 400000 then return; end if;
  foreach k in array ago loop            -- times arrive as "milliseconds ago", so a wrong phone clock does no harm
    v := case when jsonb_typeof(e->k) = 'number' then (e->>k)::numeric end;
    t := t || case when v is null then null else now() - make_interval(secs => (greatest(0, least(v, 259200000)) / 1000)::double precision) end;
  end loop;
  select coalesce(jsonb_agg(jsonb_build_array(x->>0, case when x->>1 = '1' then 1 else 0 end, least(3600000, greatest(0, (x->>2)::numeric))::int) order by n), '[]')
    into st from jsonb_array_elements(case when jsonb_typeof(e->'s') = 'array' then e->'s' else '[]' end) with ordinality a(x, n)
    where n <= 7 and x->>0 ~ '^[a-z]{2,10}$' and x->>2 ~ '^\d{1,12}$';
  if jsonb_typeof(e->'w') = 'array' then
    select coalesce(jsonb_agg(distinct x), '[]') into pk from jsonb_array_elements_text(e->'w') a(x) where x in ('city','pritam','gacl','central','pallazzo');
  end if;
  insert into public.games as g (id, phone, opened_at, started_at, done_at, claimed_at, lang, dev, steps, picks, test)
  values ((e->>'g')::uuid, (e->>'p')::uuid, coalesce(t[1], now()), t[2], t[3], t[4],
    case when e->>'l' = 'gu' then 'gu' else 'en' end,
    case when e->>'d' in ('android','iphone','other') then e->>'d' else 'other' end,
    st, pk, coalesce(e->>'t' = '1', false))
  on conflict (id) do update set
    started_at = coalesce(g.started_at, excluded.started_at), done_at = coalesce(g.done_at, excluded.done_at),
    claimed_at = coalesce(g.claimed_at, excluded.claimed_at), seen_at = now(), lang = excluded.lang,
    steps = case when jsonb_array_length(excluded.steps) >= jsonb_array_length(g.steps) then excluded.steps else g.steps end,
    picks = coalesce(g.picks, excluded.picks), test = g.test or excluded.test
  where g.phone = excluded.phone;
end $$;

-- a festival day runs from 5 am to 5 am, India time
create or replace function public.fest_day(t timestamptz) returns date language sql immutable set search_path = '' as
$$ select ((t at time zone 'Asia/Kolkata') - interval '5 hours')::date $$;

create or replace function public.stats(k text, d date default null, tests boolean default false) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare r jsonb;
begin
  if not exists (select 1 from public.game_key where hash = sha256(convert_to(coalesce(k, ''), 'UTF8'))) then return null; end if;
  with a as (select *, public.fest_day(coalesce(started_at, opened_at)) dy from public.games where test = tests),
  f as (select * from a where d is null or dy = d),
  s as (select * from f where started_at is not null),
  -- only a phone's first answer counts as what that person knew; a replay already knows the answer
  ans as (select distinct on (a.phone, x->>0) a.dy, x->>0 q, (x->>1)::int ok from a, jsonb_array_elements(a.steps) x order by a.phone, x->>0, a.started_at),
  pk as (select distinct on (phone) dy, picks from a where picks is not null order by phone, started_at),
  p as (select * from pk where d is null or dy = d)
  select jsonb_build_object(
    'at', now(),
    'opened', (select count(distinct phone) from f),
    'people', (select count(distinct phone) from s),
    'games', (select count(*) from s),
    'finished', (select count(distinct phone) from s where done_at is not null),
    'finished_games', (select count(*) from s where done_at is not null),
    'claimed', (select count(distinct phone) from s where claimed_at is not null),
    'again', (select count(*) from (select phone from s group by phone having count(*) > 1) z),
    'now', (select count(distinct phone) from a where seen_at > now() - interval '5 minutes' and started_at is not null and done_at is null),
    'secs', (select round(percentile_cont(.5) within group (order by extract(epoch from done_at - started_at))) from s where done_at is not null),
    'lang', (select coalesce(jsonb_object_agg(lang, n), '{}') from (select lang, count(distinct phone) n from s group by lang) z),
    'dev', (select coalesce(jsonb_object_agg(dev, n), '{}') from (select dev, count(distinct phone) n from s group by dev) z),
    'days', (select coalesce(jsonb_agg(jsonb_build_array(dy, n) order by dy), '[]') from (select dy, count(distinct phone) n from a where started_at is not null group by dy) z),
    'hours', (select coalesce(jsonb_object_agg(h, n), '{}') from (select extract(hour from started_at at time zone 'Asia/Kolkata')::int h, count(*) n from s group by 1) z),
    'stops', (select jsonb_agg((select count(*) from s where jsonb_array_length(steps) >= i or done_at is not null) order by i) from generate_series(1, 7) i),
    'questions', (select coalesce(jsonb_object_agg(q, jsonb_build_array(n, y)), '{}') from (select q, count(*) n, sum(ok) y from ans where d is null or dy = d group by q) z),
    'knew', jsonb_build_object('n', (select count(*) from p), 'all', (select count(*) from p where jsonb_array_length(picks) = 5),
      'by', (select coalesce(jsonb_object_agg(b, n), '{}') from (select b, count(*) n from p, jsonb_array_elements_text(picks) b group by b) z))
  ) into r;
  return r;
end $$;

revoke all on function public.track(jsonb), public.stats(text, date, boolean), public.fest_day(timestamptz) from public, anon, authenticated;
grant execute on function public.track(jsonb), public.stats(text, date, boolean) to anon;
