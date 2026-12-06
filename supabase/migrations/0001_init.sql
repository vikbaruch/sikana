-- SIKANA backend. Run in the Supabase SQL editor, or with `supabase db push`.
create extension if not exists pgcrypto;

-- ───────────── Profiles & roles ─────────────
-- role: 'admin' (system owner), 'business', 'personal'. The FIRST account created becomes the admin.
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  display_name text,
  role text not null default 'personal' check (role in ('admin', 'business', 'personal')),
  business_name text,
  status text not null default 'active' check (status in ('active', 'suspended')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and status = 'active');
$$;

create or replace function public.is_active() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and status = 'active');
$$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare kind text;
begin
  kind := coalesce(new.raw_user_meta_data ->> 'account_type', 'personal');
  if kind not in ('business', 'personal') then kind := 'personal'; end if;   -- nobody can self-assign admin
  insert into public.profiles (id, email, display_name, role, business_name)
  values (
    new.id, new.email,
    nullif(left(new.raw_user_meta_data ->> 'display_name', 80), ''),
    case when (select count(*) from public.profiles) = 0 then 'admin' else kind end,
    case when kind = 'business' then nullif(left(new.raw_user_meta_data ->> 'business_name', 120), '') end
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.protect_profile() returns trigger
language plpgsql as $$
begin
  if (new.role <> old.role or new.status <> old.status or new.id <> old.id or new.email is distinct from old.email) and not public.is_admin() then
    raise exception 'Only an admin can change role or status';
  end if;
  return new;
end $$;

create trigger protect_profile_update before update on public.profiles
  for each row execute function public.protect_profile();

alter table public.profiles enable row level security;
create policy "read own or admin" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "update own or admin" on public.profiles for update using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

-- ───────────── QR codes ─────────────
create table public.qr_codes (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references public.profiles on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  kind text not null,                       -- url, wifi, contact, ...
  content text,                             -- static codes: the exact encoded data
  destination text,                         -- dynamic codes: where the short link sends people
  is_dynamic boolean not null default false,
  short_code text unique,
  status text not null default 'active' check (status in ('active', 'paused')),
  design jsonb not null default '{}'::jsonb,
  campaign text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((is_dynamic and destination ~* '^https?://' and short_code is not null) or (not is_dynamic and content is not null))
);
create index qr_codes_owner_idx on public.qr_codes (owner, created_at desc);

create or replace function public.qr_before_write() returns trigger
language plpgsql as $$
begin
  if new.is_dynamic and new.short_code is null then
    loop
      new.short_code := lower(translate(encode(gen_random_bytes(6), 'base64'), '+/=', 'xyz'));
      new.short_code := left(new.short_code, 8);
      exit when not exists (select 1 from public.qr_codes where short_code = new.short_code);
    end loop;
  end if;
  if tg_op = 'UPDATE' then
    new.short_code := old.short_code; new.is_dynamic := old.is_dynamic; new.owner := old.owner;  -- immutable
    new.updated_at := now();
  end if;
  return new;
end $$;
create trigger qr_before_write before insert or update on public.qr_codes
  for each row execute function public.qr_before_write();

alter table public.qr_codes enable row level security;
create policy "owner or admin read" on public.qr_codes for select using (owner = auth.uid() or public.is_admin());
create policy "owner insert" on public.qr_codes for insert with check (owner = auth.uid() and public.is_active());
create policy "owner update" on public.qr_codes for update using (owner = auth.uid() and public.is_active()) with check (owner = auth.uid());
create policy "owner or admin delete" on public.qr_codes for delete using (owner = auth.uid() or public.is_admin());

-- ───────────── Scans (written only by the redirect function, using the service role) ─────────────
create table public.scans (
  id bigint generated always as identity primary key,
  qr_id uuid not null references public.qr_codes on delete cascade,
  ts timestamptz not null default now(),
  visitor text,        -- salted daily hash. No IP address is stored.
  device text, os text, browser text, country text, referrer text
);
create index scans_qr_ts_idx on public.scans (qr_id, ts desc);
alter table public.scans enable row level security;
create policy "owner or admin read scans" on public.scans for select
  using (exists (select 1 from public.qr_codes q where q.id = qr_id and (q.owner = auth.uid() or public.is_admin())));

create view public.qr_codes_with_stats with (security_invoker = true) as
  select q.*, coalesce(c.n, 0)::int as scans, c.last as last_scan
  from public.qr_codes q
  left join (select qr_id, count(*) n, max(ts) last from public.scans group by qr_id) c on c.qr_id = q.id;

-- ───────────── Analytics ─────────────
-- Only the caller's own codes (even for admins), optionally one code.
create or replace function public.analytics_overview(p_days int default 30, p_qr uuid default null) returns jsonb
language sql stable as $$
  with s as (
    select sc.*, q.name as qname from public.scans sc join public.qr_codes q on q.id = sc.qr_id
    where q.owner = auth.uid() and sc.ts >= now() - make_interval(days => greatest(1, least(p_days, 365)))
      and (p_qr is null or sc.qr_id = p_qr)
  )
  select jsonb_build_object(
    'scans', (select count(*) from s),
    'uniques', (select count(distinct visitor) from s),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('d', d, 'scans', n, 'uniques', u) order by d), '[]'::jsonb)
              from (select ts::date d, count(*) n, count(distinct visitor) u from s group by 1) x),
    'devices', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]'::jsonb)
                from (select coalesce(device, 'Unknown') k, count(*) n from s group by 1) x),
    'os', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]'::jsonb)
           from (select coalesce(os, 'Unknown') k, count(*) n from s group by 1) x),
    'countries', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]'::jsonb)
                  from (select coalesce(country, 'Unknown') k, count(*) n from s group by 1 order by 2 desc limit 10) x),
    'referrers', (select coalesce(jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc), '[]'::jsonb)
                  from (select coalesce(referrer, 'Direct') k, count(*) n from s group by 1 order by 2 desc limit 8) x),
    'top', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name, 'n', n) order by n desc), '[]'::jsonb)
            from (select qr_id id, qname name, count(*) n from s group by 1, 2 order by 3 desc limit 8) x)
  );
$$;

create or replace function public.admin_overview() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  return jsonb_build_object(
    'users', (select jsonb_build_object('total', count(*), 'admin', count(*) filter (where role = 'admin'),
              'business', count(*) filter (where role = 'business'), 'personal', count(*) filter (where role = 'personal'),
              'suspended', count(*) filter (where status = 'suspended'), 'new_7d', count(*) filter (where created_at > now() - interval '7 days')) from profiles),
    'codes', (select jsonb_build_object('total', count(*), 'dynamic', count(*) filter (where is_dynamic)) from qr_codes),
    'scans_30d', (select count(*) from scans where ts > now() - interval '30 days')
  );
end $$;
