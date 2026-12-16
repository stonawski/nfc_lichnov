-- READ-ONLY operational audit: run in Supabase SQL Editor as project owner.
-- This file does not create, drop, grant or revoke any privileges.
-- Do not paste raw OAuth tokens, HTTP headers, cron.job.command or passwords
-- into GitHub issues or chat. Share only redacted result tables.

-- A. Every public application table, RLS status and effective grants.
select
  n.nspname as schema_name,
  c.relname as table_name,
  c.relrowsecurity as rls_enabled,
  has_table_privilege('anon', c.oid, 'SELECT') as anon_table_select,
  has_any_column_privilege('anon', c.oid, 'SELECT') as anon_any_column_select,
  has_table_privilege('anon', c.oid, 'INSERT') as anon_insert,
  has_table_privilege('anon', c.oid, 'UPDATE') as anon_update,
  has_table_privilege('anon', c.oid, 'DELETE') as anon_delete,
  has_table_privilege('authenticated', c.oid, 'INSERT') as authenticated_insert,
  has_table_privilege('authenticated', c.oid, 'UPDATE') as authenticated_update,
  has_table_privilege('authenticated', c.oid, 'DELETE') as authenticated_delete
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relkind in ('r', 'p')
order by c.relname;

-- B. Confirm source_payload and minor birth dates are not granted to browser
-- roles. Must be FALSE for both roles after the privacy migration.
select
  c.table_name,
  c.column_name,
  has_column_privilege('anon', format('public.%I', c.table_name),
    c.column_name, 'SELECT') as anon_can_read,
  has_column_privilege('authenticated', format('public.%I', c.table_name),
    c.column_name, 'SELECT') as authenticated_can_read
from information_schema.columns c
where c.table_schema = 'public'
  and (c.column_name = 'source_payload'
       or (c.table_name = 'players' and c.column_name = 'birth_date'))
order by c.table_name, c.column_name;

-- C. Inspect all existing row policies. Pay particular attention to SELECT
-- policies with USING (true) on unpublished/private content and WRITE
-- policies with unchecked WITH CHECK clauses.
select schemaname, tablename, policyname, permissive,
  roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
order by tablename, cmd, policyname;

-- D. Flag views that may expose sensitive columns by owner privileges.
-- Names/booleans only: don't print view SQL (which may contain secrets).
select
  v.schemaname,
  v.viewname,
  (v.definition ilike '%source_payload%' or v.definition ilike '%birth_date%')
    as references_sensitive_column,
  ('security_invoker=true' = any(coalesce(c.reloptions, array[]::text[])))
    as security_invoker
from pg_views v
join pg_namespace n on n.nspname = v.schemaname
join pg_class c on c.relnamespace = n.oid and c.relname = v.viewname
where v.schemaname = 'public'
order by v.viewname;

-- E. Publicly executable SECURITY DEFINER functions also need a dedicated
-- review: table column grants alone do not prevent those functions from
-- returning private data. List names and grants, never function source.
select
  p.proname as function_name,
  has_function_privilege('anon', p.oid, 'EXECUTE') as anon_can_call,
  has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_can_call
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.prosecdef
order by p.proname;

-- F. SQL notices (not function payloads) identifying which scheduler entries
-- might invoke FAČR synchronization. If cron.job is absent, external
-- schedules (cron-job.org, GitHub Actions, etc.) remain possible.
do $cron_audit$
declare
  job record;
begin
  if to_regclass('cron.job') is null then
    raise notice 'pg_cron: cron.job is not installed or accessible.';
  else
    for job in execute
      'select jobid, coalesce(jobname, '''') as jobname, schedule, command from cron.job'
    loop
      raise notice 'jobid=%, jobname=%, schedule=%, references_facr_or_sync=%',
        job.jobid, job.jobname, job.schedule,
        job.command ~* '(facr|fačr|sync)';
      -- NEVER print job.command: it may contain an authorization token.
    end loop;
  end if;
end
$cron_audit$;
