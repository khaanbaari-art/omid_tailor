-- OMID TAILOR commercial accounts, 30-day trial, activation codes and isolated cloud backups.
-- Run this entire file once in Supabase SQL Editor.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.omid_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);
create table if not exists public.omid_licenses (
  user_id uuid primary key references auth.users(id) on delete cascade,
  trial_started_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '30 days'),
  plan text not null default 'trial' check (plan in ('trial','subscription')),
  updated_at timestamptz not null default now()
);
create table if not exists public.omid_activation_codes (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  duration_days integer not null check (duration_days in (30,90,365)),
  redeemed_by uuid references auth.users(id) on delete set null,
  redeemed_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.omid_backups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.omid_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.omid_profiles enable row level security;
alter table public.omid_licenses enable row level security;
alter table public.omid_activation_codes enable row level security;
alter table public.omid_backups enable row level security;
alter table public.omid_admins enable row level security;

drop policy if exists omid_profile_owner_read on public.omid_profiles;
create policy omid_profile_owner_read on public.omid_profiles
  for select to authenticated using (user_id = auth.uid());

drop policy if exists omid_license_owner_read on public.omid_licenses;
create policy omid_license_owner_read on public.omid_licenses
  for select to authenticated using (user_id = auth.uid());

drop policy if exists omid_backup_owner_read on public.omid_backups;
create policy omid_backup_owner_read on public.omid_backups
  for select to authenticated using (user_id = auth.uid());
drop policy if exists omid_backup_owner_insert on public.omid_backups;
create policy omid_backup_owner_insert on public.omid_backups
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists omid_backup_owner_update on public.omid_backups;
create policy omid_backup_owner_update on public.omid_backups
  for update to authenticated using (user_id = auth.uid())
  with check (user_id = auth.uid());

revoke all on public.omid_profiles, public.omid_licenses,
  public.omid_activation_codes, public.omid_backups, public.omid_admins from anon;
revoke all on public.omid_activation_codes, public.omid_admins from authenticated;
grant select on public.omid_profiles, public.omid_licenses to authenticated;
grant select, insert, update on public.omid_backups to authenticated;

create or replace function public.omid_on_signup()
returns trigger language plpgsql security definer set search_path = pg_catalog, public, extensions
as $$
begin
  insert into public.omid_profiles(user_id,email)
  values(new.id,new.email)
  on conflict(user_id) do update set email=excluded.email;
  insert into public.omid_licenses(user_id,trial_started_at,expires_at,plan)
  values(new.id,now(),now()+interval '30 days','trial')
  on conflict(user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists omid_auth_user_created on auth.users;
create trigger omid_auth_user_created after insert on auth.users
for each row execute procedure public.omid_on_signup();

create or replace function public.omid_my_license()
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, extensions
as $function$
declare l public.omid_licenses;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;

  -- The shop owner/admin has permanent access and is never blocked by trial expiry.
  if exists(select 1 from public.omid_admins where user_id=auth.uid()) then
    return jsonb_build_object(
      'trial_started_at',null,
      'expires_at',null,
      'plan','admin',
      'active',true
    );
  end if;

  insert into public.omid_licenses(user_id,trial_started_at,expires_at,plan)
  values(auth.uid(),now(),now()+interval '30 days','trial')
  on conflict(user_id) do nothing;
  select * into l from public.omid_licenses where user_id=auth.uid();
  return jsonb_build_object(
    'trial_started_at',l.trial_started_at,
    'expires_at',l.expires_at,
    'plan',l.plan,
    'active',(l.expires_at > now())
  );
end;
$function$;

create or replace function public.omid_redeem_code(p_code text)
returns jsonb language plpgsql security definer set search_path = pg_catalog, public, extensions
as $$
declare c public.omid_activation_codes; l public.omid_licenses; h text;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
  h := encode(extensions.digest(
    upper(regexp_replace(trim(p_code),'[^A-Za-z0-9]','','g')),'sha256'
  ),'hex');
  select * into c from public.omid_activation_codes where code_hash=h for update;
  if c.id is null then raise exception 'INVALID_CODE'; end if;
  if c.redeemed_by is not null then raise exception 'CODE_ALREADY_USED'; end if;

  insert into public.omid_licenses(user_id,trial_started_at,expires_at,plan)
  values(auth.uid(),now(),now()+interval '30 days','trial')
  on conflict(user_id) do nothing;
  select * into l from public.omid_licenses where user_id=auth.uid() for update;
  update public.omid_licenses
    set expires_at=greatest(l.expires_at,now()) + make_interval(days=>c.duration_days),
        plan='subscription', updated_at=now()
    where user_id=auth.uid()
    returning * into l;
  update public.omid_activation_codes
    set redeemed_by=auth.uid(), redeemed_at=now()
    where id=c.id and redeemed_by is null;
  if not found then raise exception 'CODE_ALREADY_USED'; end if;
  return jsonb_build_object('active',true,'expires_at',l.expires_at,'plan',l.plan);
end;
$$;

create or replace function public.omid_admin_create_code(p_days integer)
returns text language plpgsql security definer set search_path = pg_catalog, public, extensions
as $$
declare raw_code text;
begin
  if auth.uid() is null or not exists(
    select 1 from public.omid_admins where user_id=auth.uid()
  ) then raise exception 'ADMIN_REQUIRED'; end if;
  if p_days not in (30,90,365) then raise exception 'INVALID_DURATION'; end if;
  raw_code := upper(encode(extensions.gen_random_bytes(10),'hex'));
  insert into public.omid_activation_codes(code_hash,duration_days)
  values(encode(extensions.digest(raw_code,'sha256'),'hex'),p_days);
  return raw_code;
end;
$$;

create or replace function public.omid_admin_list_licenses()
returns table(email text,plan text,expires_at timestamptz,active boolean)
language plpgsql security definer set search_path = pg_catalog, public, extensions
as $$
begin
  if auth.uid() is null or not exists(
    select 1 from public.omid_admins where user_id=auth.uid()
  ) then raise exception 'ADMIN_REQUIRED'; end if;
  return query
    select p.email,l.plan,l.expires_at,(l.expires_at>now())
    from public.omid_licenses l
    left join public.omid_profiles p on p.user_id=l.user_id
    order by l.updated_at desc;
end;
$$;

revoke all on function public.omid_my_license() from public, anon;
revoke all on function public.omid_redeem_code(text) from public, anon;
revoke all on function public.omid_admin_create_code(integer) from public, anon;
revoke all on function public.omid_admin_list_licenses() from public, anon;
grant execute on function public.omid_my_license() to authenticated;
grant execute on function public.omid_redeem_code(text) to authenticated;
grant execute on function public.omid_admin_create_code(integer) to authenticated;
grant execute on function public.omid_admin_list_licenses() to authenticated;

-- After registering your own manager account, run once with your actual email:
-- insert into public.omid_admins(user_id)
-- select id from auth.users where lower(email)=lower('YOUR_ADMIN_EMAIL');
