-- NFC Lichnov: protect minors' birth dates and imported FAČR raw payloads.
-- Stage first. Deploy AFTER the corresponding frontend PR is deployed.
-- Database grants are the security boundary; removing a field in React alone
-- does not prevent an anonymous Data API client from querying it.
--
-- This migration does not delete or rewrite historical FAČR data.

begin;

-- Hard fail rather than applying a partial ACL change on an unknown schema.
do $preflight$
begin
  if to_regclass('public.players') is null then
    raise exception 'Expected public.players table is missing';
  end if;
  if to_regprocedure('public.can_edit_content()') is null then
    raise exception 'Expected public.can_edit_content() function is missing';
  end if;
  if not exists (
    select 1 from pg_attribute
    where attrelid = 'public.players'::regclass
      and attname = 'birth_date' and not attisdropped
  ) then
    raise exception 'Expected players.birth_date column is missing';
  end if;
end
$preflight$;

-- A PostgreSQL table-level SELECT grant OVERRIDES a per-column revoke.
-- Drop the broad read grant and restore only the explicitly non-sensitive
-- columns for both browser roles. service_role / owner remain unaffected.
do $permissions$
declare
  target record;
  anon_columns text;
  authenticated_columns text;
  relation_name text;
begin
  for target in
    select distinct c.table_name
    from information_schema.columns c
    join pg_class t on t.oid = to_regclass(format('public.%I', c.table_name))
    where c.table_schema = 'public'
      and t.relkind in ('r', 'p')
      and (c.column_name = 'source_payload'
        or (c.table_name = 'players' and c.column_name = 'birth_date'))
  loop
    relation_name := format('public.%I', target.table_name);

    -- Preserve exact *previous* visibility on each remaining safe column.
    -- Never make a private FAČR import table newly readable to anon just
    -- because it happens to contain source_payload.
    select
      string_agg(format('%I', a.attname), ', ' order by a.attnum)
        filter (where has_column_privilege('anon', relation_name, a.attname, 'SELECT')),
      string_agg(format('%I', a.attname), ', ' order by a.attnum)
        filter (where has_column_privilege('authenticated', relation_name, a.attname, 'SELECT'))
    into anon_columns, authenticated_columns
    from pg_attribute a
    where a.attrelid = to_regclass(relation_name)
      and a.attnum > 0 and not a.attisdropped
      and a.attname <> 'source_payload'
      and not (target.table_name = 'players' and a.attname = 'birth_date');

    execute format(
      'revoke select on table public.%I from public, anon, authenticated',
      target.table_name
    );
    if anon_columns is not null then
      execute format(
        'grant select (%s) on table public.%I to anon',
        anon_columns, target.table_name
      );
    end if;
    if authenticated_columns is not null then
      execute format(
        'grant select (%s) on table public.%I to authenticated',
        authenticated_columns, target.table_name
      );
    end if;
  end loop;
end
$permissions$;

-- Anonymous clients must not write to ANY application table in public.
-- For an authenticated browser, existing CMS RLS policies remain necessary.
revoke insert, update, delete, truncate, references, trigger
  on all tables in schema public
  from public, anon;

-- New public views expose lineup/timeline rows without source_payload.
-- They run with the invoker's permissions and RLS, not the view owner's.
do $safe_match_views$
declare
  source_name text;
  safe_columns text;
begin
  foreach source_name in array array[
    'match_events', 'match_timeline', 'match_incidents', 'match_actions',
    'match_lineups', 'match_squad', 'match_rosters', 'match_participants'
  ]
  loop
    if to_regclass(format('public.%I', source_name)) is null then
      continue;
    end if;
    if not exists (
      select 1 from pg_class
      where oid = to_regclass(format('public.%I', source_name))
        and relkind in ('r', 'p')
    ) then
      continue;
    end if;

    select string_agg(format('%I', a.attname), ', ' order by a.attnum)
    into safe_columns
    from pg_attribute a
    where a.attrelid = to_regclass(format('public.%I', source_name))
      and a.attnum > 0 and not a.attisdropped
      and a.attname not in ('source_payload', 'birth_date');

    execute format(
      'create or replace view public.%I with (security_invoker = true) as select %s from public.%I',
      'nfc_public_' || source_name, safe_columns, source_name
    );
    execute format(
      'revoke all on public.%I from public, anon, authenticated',
      'nfc_public_' || source_name
    );
    execute format(
      'grant select on public.%I to anon, authenticated',
      'nfc_public_' || source_name
    );
  end loop;
end
$safe_match_views$;

-- The existing CMS needs DOB only when an authorized editor opens a profile.
-- SECURITY DEFINER is restricted to that single value and checks editor
-- permissions BEFORE reading, with a fixed, empty search_path.
create or replace function public.nfc_admin_player_birth_date(p_player_id uuid)
returns date
language plpgsql
stable
security definer
set search_path = ''
as $dob$
begin
  if (select public.can_edit_content()) is distinct from true then
    raise exception 'Editor permission required' using errcode = '42501';
  end if;

  return (
    select p.birth_date
    from public.players as p
    where p.id = p_player_id
  );
end
$dob$;

revoke all on function public.nfc_admin_player_birth_date(uuid)
  from public, anon, authenticated;
grant execute on function public.nfc_admin_player_birth_date(uuid)
  to authenticated;

-- Do not leave FAČR tables without RLS. If a target was previously
-- public with RLS disabled, preserve its public read behaviour explicitly.
-- Existing RLS-enabled tables keep their prior read policies unchanged.
do $enable_facr_rls$
declare
  source_name text;
  source_oid regclass;
  was_enabled boolean;
  condition text;
begin
  foreach source_name in array array[
    'teams', 'team_seasons', 'players', 'staff', 'matches', 'standings',
    'match_players', 'match_events', 'match_timeline', 'match_incidents',
    'match_actions', 'match_lineups', 'match_squad',
    'match_rosters', 'match_participants'
  ]
  loop
    source_oid := to_regclass(format('public.%I', source_name));
    if source_oid is null then continue; end if;
    select c.relrowsecurity into was_enabled
    from pg_class c where c.oid = source_oid and c.relkind in ('r', 'p');
    if not found then continue; end if;

    if not was_enabled then
      execute format('alter table public.%I enable row level security', source_name);
      condition := case
        when source_name in ('teams', 'staff', 'players', 'team_seasons')
          and exists (
            select 1 from pg_attribute
            where attrelid = source_oid and attname = 'active' and not attisdropped
          )
          then '(active is true or (auth.role() = ''authenticated'' and public.can_edit_content()))'
        else 'true'
      end;
      execute format(
        'create policy nfc_facr_existing_public_read on public.%I for select to anon, authenticated using (%s)',
        source_name, condition
      );
    end if;
  end loop;
end
$enable_facr_rls$;

-- Guarantee a permissive policy for visible player rows even if the table
-- had no public SELECT policy before this migration; the restrictive filter
-- below prevents older broad policies from widening that visibility.
do $players_public_select$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'players'
      and policyname = 'nfc_visible_players_select'
  ) then
    execute $create$
      create policy nfc_visible_players_select
      on public.players for select to anon, authenticated
      using (active is true or (auth.role() = 'authenticated' and public.can_edit_content()))
    $create$;
  end if;
end
$players_public_select$;

-- Preserve all existing SELECT policies. Enforce that even an overly broad
-- permissive write policy can only be used by a verified CMS editor.
-- service_role bypasses RLS so the FAČR Edge Function is unaffected.
do $write_guards$
declare
  t record;
  guard record;
begin
  for t in
    select n.nspname, c.relname
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r','p')
      and c.relrowsecurity
  loop
    for guard in select * from (
      values
        ('INSERT', 'nfc_editor_only_insert', 'with check'),
        ('UPDATE', 'nfc_editor_only_update', 'using'),
        ('DELETE', 'nfc_editor_only_delete', 'using')
    ) as g(cmd, policy_name, clause)
    loop
      if not exists (
        select 1 from pg_policies
        where schemaname = t.nspname and tablename = t.relname
          and policyname = guard.policy_name
      ) then
        execute format(
          'create policy %I on %I.%I as restrictive for %s to authenticated %s (public.can_edit_content())',
          guard.policy_name, t.nspname, t.relname, guard.cmd, guard.clause
        );
      end if;
    end loop;
  end loop;
end
$write_guards$;

-- A restrictive read policy is needed for youth data because existing broad
-- SELECT policies otherwise OR together and could expose inactive profiles.
alter table public.players enable row level security;
do $players_rls$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'players'
      and policyname = 'nfc_public_active_players_only'
  ) then
    execute $create$
      create policy nfc_public_active_players_only
      on public.players
      as restrictive for select to anon, authenticated
      using (active is true or (auth.role() = 'authenticated' and public.can_edit_content()))
    $create$;
  end if;
end
$players_rls$;

-- Refuse to finish if the resulting browser roles can still read sensitive
-- fields through inherited/table grants. This makes the migration atomic.
do $verify_acl$
declare
  target record;
begin
  for target in
    select c.table_name, c.column_name
    from information_schema.columns c
    where c.table_schema = 'public'
      and (c.column_name = 'source_payload'
        or (c.table_name = 'players' and c.column_name = 'birth_date'))
  loop
    if has_column_privilege('anon',
      format('public.%I', target.table_name),
      target.column_name, 'SELECT')
      or has_column_privilege('authenticated',
      format('public.%I', target.table_name),
      target.column_name, 'SELECT')
    then
      raise exception 'Sensitive column still exposed: %.%',
        target.table_name, target.column_name;
    end if;
  end loop;
end
$verify_acl$;

commit;
