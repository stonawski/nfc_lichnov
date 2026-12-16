import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const data = readFileSync(new URL('../src/lib/data.ts', import.meta.url), 'utf8')
const admin = readFileSync(new URL('../src/lib/adminData.ts', import.meta.url), 'utf8')
const sql = readFileSync(
  new URL('../supabase/migrations/20261216190000_facr_privacy_and_rls.sql', import.meta.url),
  'utf8',
)

test('public player requests never select minors birth dates', () => {
  const section = data.split('export async function fetchPlayersByTeam(')[1]
    ?.split('export async function fetchDisplayPlayersByTeam(')[0]
  assert.ok(section)
  assert.doesNotMatch(section, /\.select\([^)]*birth_date/)
})

test('editor obtains sensitive birth date only via checked RPC', () => {
  const adminSelect = admin.split('const playerSelect =')[1]?.split('export type CreatePlayerInput')[0]
  assert.ok(adminSelect)
  assert.doesNotMatch(adminSelect, /birth_date/)
  assert.match(admin, /nfc_admin_player_birth_date/)
  assert.match(sql, /public\.can_edit_content\(\)/)
  assert.match(sql, /security definer/)
})

test('migration removes table-level grants before restoring safe columns', () => {
  const revoke = sql.indexOf('revoke select on table public.%I')
  const grant = sql.indexOf('grant select (%s) on table public.%I')
  assert.ok(revoke > -1 && grant > revoke)
  assert.match(sql, /a\.attname <> 'source_payload'/)
  assert.match(sql, /a\.attname = 'birth_date'/)
  assert.match(sql, /has_column_privilege\('anon'/)
  assert.match(sql, /has_column_privilege\('authenticated'/)
})

test('timeline requests prefer RLS-aware views over legacy raw tables', () => {
  assert.match(data, /nfc_public_\$\{table\}/)
  assert.match(sql, /security_invoker = true/)
  assert.match(data, /Do not touch the raw table if the sanitized view exists/)
})

test('live-schema migration is intentionally narrow', () => {
  assert.match(sql, /drop policy if exists "staff public read"/)
  assert.match(sql, /revoke insert, update, delete, truncate/)
  assert.match(sql, /raise exception 'Public table without RLS or anon DML still enabled'/)
  assert.doesNotMatch(sql, /create policy nfc_facr_existing_public_read/)
  assert.doesNotMatch(sql, /auth\.role\(\)/)
})
