-- NFC Lichnov, 2026-12-16: targeted GDPR / FAČR ACL hardening.
-- Based on the audited *live* schema: all 18 public tables already have RLS.
-- This migration DOES NOT rewrite existing editorial RLS policies or data.
-- Roll out only once the matching frontend is deployed.
begin;
set local lock_timeout = '5s';
set local statement_timeout = '45s';

do $preflight$
begin
  if to_regclass('public.players') is null
     or to_regprocedure('public.can_edit_content()') is null then
    raise exception 'Missing players or editor authorization function';
  end if;
  if not exists (
    select 1 from pg_attribute
    where attrelid='public.players'::regclass
      and attname='birth_date' and not attisdropped
  ) then
    raise exception 'Missing players.birth_date';
  end if;
  if exists (
    select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relkind in ('r','p')
      and not c.relrowsecurity
  ) then
    raise exception 'Public table without RLS: inspect before deploying';
  end if;
end
$preflight$;

-- PostgreSQL table-level SELECT overrides a column-level REVOKE. Save
-- exactly the *previously effective* non-sensitive readable columns for
-- each browser role, then revoke full-table access and re-grant those columns.
-- Preserves service_role, postgres and all RLS SELECT rules.
do $column_acl$
declare
  target record;
  anon_cols text;
  auth_cols text;
  relation_name text;
begin
  for target in
    select distinct c.table_name
    from information_schema.columns c
    where c.table_schema='public'
      and (c.column_name='source_payload'
        or (c.table_name='players' and c.column_name='birth_date'))
  loop
    relation_name := format('public.%I', target.table_name);

    select
      string_agg(format('%I',a.attname), ', ' order by a.attnum)
        filter (where has_column_privilege('anon',relation_name,a.attname,'SELECT')),
      string_agg(format('%I',a.attname), ', ' order by a.attnum)
        filter (where has_column_privilege('authenticated',relation_name,a.attname,'SELECT'))
    into anon_cols,auth_cols
    from pg_attribute a
    where a.attrelid=to_regclass(relation_name)
      and a.attnum>0 and not a.attisdropped
      and a.attname <> 'source_payload'
      and not (target.table_name='players' and a.attname = 'birth_date');

    execute format('revoke select on table public.%I from public, anon, authenticated',target.table_name);
    -- Also remove any explicit per-column grants that may exist.
    if exists (
      select 1 from pg_attribute a where a.attrelid=to_regclass(relation_name)
        and a.attname='source_payload' and not a.attisdropped
    ) then
      execute format('revoke select (source_payload) on table public.%I from public, anon, authenticated',target.table_name);
    end if;
    if target.table_name='players' then
      execute 'revoke select (birth_date) on table public.players from public, anon, authenticated';
    end if;

    if anon_cols is not null then
      execute format('grant select (%s) on table public.%I to anon',anon_cols,target.table_name);
    end if;
    if auth_cols is not null then
      execute format('grant select (%s) on table public.%I to authenticated',auth_cols,target.table_name);
    end if;
  end loop;
end
$column_acl$;

-- Editor-only DOB lookup; an ordinary authenticated user cannot call it
-- successfully and anonymous users have no EXECUTE privilege at all.
create or replace function public.nfc_admin_player_birth_date(p_player_id uuid)
returns date
language plpgsql stable security definer
set search_path = ''
as $dob$
begin
  if (select auth.uid()) is null
     or (select public.can_edit_content()) is distinct from true then
    raise exception 'Editor permission required' using errcode='42501';
  end if;
  return (select p.birth_date from public.players p where p.id=p_player_id);
end
$dob$;

revoke all on function public.nfc_admin_player_birth_date(uuid)
  from public, anon, authenticated;
grant execute on function public.nfc_admin_player_birth_date(uuid)
  to authenticated;

-- Public timeline/lineup consumers may use SELECT * from these sanitized
-- views. security_invoker=true ensures underlying RLS applies to each query.
do $match_views$
declare
  name text;
  safe_cols text;
begin
  foreach name in array array[
    'match_events','match_players','match_timeline','match_incidents',
    'match_actions','match_lineups','match_squad',
    'match_rosters','match_participants'
  ] loop
    if to_regclass(format('public.%I',name)) is null then continue; end if;
    select string_agg(format('%I',a.attname), ', ' order by a.attnum)
    into safe_cols
    from pg_attribute a
    where a.attrelid=to_regclass(format('public.%I',name))
      and a.attnum>0 and not a.attisdropped
      and a.attname not in ('source_payload','birth_date');
    if safe_cols is null then
      raise exception 'No safe fields in %',name;
    end if;

    execute format(
      'create or replace view public.%I with (security_invoker = true) as select %s from public.%I',
      'nfc_public_'||name,safe_cols,name
    );
    execute format(
      'revoke all on public.%I from public, anon, authenticated',
      'nfc_public_'||name
    );
    execute format(
      'grant select on public.%I to anon, authenticated',
      'nfc_public_'||name
    );
  end loop;
end
$match_views$;

-- Existing RLS restricts writes to editors/admins. Anonymous roles have
-- no reason to carry DML privileges, even if RLS already blocks operations.
revoke insert, update, delete, truncate, references, trigger
  on all tables in schema public from public, anon;

-- Previously an overly broad 'staff public read' policy made inactive
-- records visible. Keep 'Public read active staff' and editor policies.
drop policy if exists "staff public read" on public.staff;

-- Fail atomically if any browser can still read private columns, any
-- anonymous DML privilege survives, or an exposed public table lacks RLS.
do $verify$
declare
  col record;
begin
  for col in
    select c.table_name,c.column_name
    from information_schema.columns c
    where c.table_schema='public'
      and (c.column_name='source_payload'
        or (c.table_name='players' and c.column_name='birth_date'))
  loop
    if has_column_privilege('anon',format('public.%I',col.table_name),col.column_name,'SELECT')
       or has_column_privilege('authenticated',format('public.%I',col.table_name),col.column_name,'SELECT')
    then
      raise exception 'Sensitive column still exposed: %.%',col.table_name,col.column_name;
    end if;
  end loop;

  if exists (
    select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relkind in ('r','p')
      and (
        not c.relrowsecurity
        or has_table_privilege('anon',c.oid,'INSERT')
        or has_table_privilege('anon',c.oid,'UPDATE')
        or has_table_privilege('anon',c.oid,'DELETE')
      )
  ) then
    raise exception 'Public table without RLS or anon DML still enabled';
  end if;
end
$verify$;

-- Ensure the new RPC and sanitized match views are available to PostgREST.
notify pgrst, 'reload schema';
commit;
