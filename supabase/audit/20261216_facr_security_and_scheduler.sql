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

-- D. Identify public-schema views that may still expose raw API payloads.
-- This lists view names only; never share view definitions containing tokens.
select v.schemaname, v.viewname
from pg_views v
where v.schemaname = 'public'
order by v.viewname;

-- E. SQL notices (not function payloads) identifying which scheduler entries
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
