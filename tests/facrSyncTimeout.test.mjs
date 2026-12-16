import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const load = (name) =>
  readFileSync(new URL(`../supabase/functions/${name}/index.ts`, import.meta.url), 'utf8')

const team = load('sync-team')
const standings = load('sync-standings')
const details = load('sync-match-details')
const all = load('sync-all')

test('each FAČR client bounds every external HTTP request', () => {
  for (const [name, source] of [
    ['sync-team', team],
    ['sync-standings', standings],
    ['sync-match-details', details],
  ]) {
    assert.match(source, /const FACR_FETCH_TIMEOUT_MS = (15_000|20_000);/, name)
    assert.match(source, /const facrDeadlineAtMs = Date\.now\(\) \+ 100_000;/, name)
    assert.match(source, /const remainingMs = facrDeadlineAtMs - Date\.now\(\);/, name)
    assert.match(
      source,
      /signal: AbortSignal\.timeout\(Math\.min\(FACR_FETCH_TIMEOUT_MS, remainingMs - 2_000\)\)/,
      name,
    )
    assert.match(source, /status:\s*"error"/, name)
    assert.match(source, /timeout \? 503 : 500/, name)
  }
})

test('orchestrator has per-child and total time budgets', () => {
  assert.match(all, /const SYNC_RUN_BUDGET_MS = 105_000;/)
  assert.match(all, /const SYNC_CHILD_TIMEOUT_MS = 30_000;/)
  assert.match(all, /const deadlineAtMs = Date\.now\(\) \+ SYNC_RUN_BUDGET_MS;/)
  assert.match(all, /remainingMs <= 5_000/)
  assert.match(
    all,
    /signal: AbortSignal\.timeout\(\s*Math\.min\(SYNC_CHILD_TIMEOUT_MS, remainingMs - 5_000\)\s*\)/,
  )

  for (const child of ['sync-team', 'sync-standings', 'sync-match-details']) {
    assert.match(all, new RegExp(`"${child}",\\s*team\\.slug,\\s*deadlineAtMs`))
  }
  assert.match(all, /status:\s*overallSuccess\s*\? "success"\s*: "error"/)
  assert.match(all, /finished_at:\s*now/)
})

test('platform AbortSignal.timeout aborts a stalled request', async () => {
  const signal = AbortSignal.timeout(10)
  // Node's AbortSignal.timeout timer is unref'ed: keep the test event loop
  // alive with an explicit timer so the signal has time to fire.
  await new Promise((resolve) => setTimeout(resolve, 40))
  assert.equal(signal.aborted, true)
  assert.equal(signal.reason.name, 'TimeoutError')
})
