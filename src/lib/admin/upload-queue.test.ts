import { describe, expect, it } from 'vitest'

import { type JobFailure, UploadQueue, type UploadJob } from '@/lib/admin/upload-queue'

/** A promise the test settles by hand. */
type Deferred = {
  name: string
  onProgress: (fraction: number) => void
  resolve: (url: string) => void
  reject: (error: unknown) => void
}

class Unusable extends Error {}

/** Lets the queue's `then` callbacks run. */
const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

function setup(concurrency = 3) {
  const calls: Deferred[] = []
  const delivered: string[] = []
  let snapshots: UploadJob[] = []
  let id = 0
  let active = 0
  let maxActive = 0

  const queue = new UploadQueue<string, string>({
    concurrency,
    createId: () => `job-${++id}`,
    run: (name, onProgress) => {
      active++
      maxActive = Math.max(maxActive, active)
      return new Promise<string>((resolve, reject) => {
        calls.push({
          name,
          onProgress,
          resolve: (url) => {
            active--
            resolve(url)
          },
          reject: (error) => {
            active--
            reject(error)
          },
        })
      })
    },
    onDone: (url) => delivered.push(url),
    onChange: (jobs) => {
      snapshots = jobs
    },
    describeError: (error): JobFailure =>
      error instanceof Unusable
        ? { message: 'Fotku nejde načíst.', retryable: false }
        : { message: 'Nahrávání selhalo.', retryable: true },
  })

  const call = (name: string) => {
    const found = calls.filter((entry) => entry.name === name).at(-1)
    if (!found) throw new Error(`${name} has not started`)
    return found
  }
  const status = () => Object.fromEntries(snapshots.map((job) => [job.name, job.status]))
  const files = (...names: string[]) => names.map((name) => ({ name, file: name }))

  return {
    queue,
    calls,
    call,
    delivered,
    status,
    files,
    jobs: () => snapshots,
    maxActive: () => maxActive,
  }
}

describe('UploadQueue', () => {
  it('runs at most three files at once and starts the next as one finishes', async () => {
    const t = setup()
    t.queue.add(t.files('a', 'b', 'c', 'd', 'e', 'f', 'g'))

    expect(t.calls.map((entry) => entry.name)).toEqual(['a', 'b', 'c'])
    expect(t.status()).toMatchObject({ a: 'running', d: 'queued', g: 'queued' })

    t.call('b').resolve('url-b')
    await flush()
    expect(t.calls.map((entry) => entry.name)).toEqual(['a', 'b', 'c', 'd'])

    t.call('a').resolve('url-a')
    t.call('c').reject(new Error('offline'))
    await flush()
    expect(t.calls.map((entry) => entry.name)).toEqual(['a', 'b', 'c', 'd', 'e', 'f'])

    for (const name of ['d', 'e', 'f']) t.call(name).resolve(`url-${name}`)
    await flush()
    t.call('g').resolve('url-g')
    await flush()

    expect(t.maxActive()).toBe(3)
    expect(t.queue.busy).toBe(false)
  })

  it('honours another limit', () => {
    const t = setup(1)
    t.queue.add(t.files('a', 'b'))
    expect(t.calls.map((entry) => entry.name)).toEqual(['a'])
  })

  it('keeps the successful files when others fail', async () => {
    const t = setup()
    t.queue.add(t.files('a', 'b', 'c', 'd'))

    t.call('a').resolve('url-a')
    t.call('b').reject(new Error('500'))
    t.call('c').resolve('url-c')
    await flush()
    t.call('d').reject(new Unusable())
    await flush()

    expect(t.delivered).toEqual(['url-a', 'url-c'])
    expect(t.status()).toEqual({ a: 'done', b: 'failed', c: 'done', d: 'failed' })
    const failed = t.jobs().filter((job) => job.status === 'failed')
    expect(failed).toMatchObject([
      { name: 'b', error: 'Nahrávání selhalo.', retryable: true },
      { name: 'd', error: 'Fotku nejde načíst.', retryable: false },
    ])
    expect(t.queue.busy).toBe(false)
  })

  it('retries one failed file on its own and hands it over when it succeeds', async () => {
    const t = setup()
    t.queue.add(t.files('a', 'b', 'c'))
    t.call('a').resolve('url-a')
    t.call('b').reject(new Error('timeout'))
    t.call('c').resolve('url-c')
    await flush()
    expect(t.calls).toHaveLength(3)

    t.queue.retry(t.jobs().find((job) => job.name === 'b')!.id)
    expect(t.calls.map((entry) => entry.name)).toEqual(['a', 'b', 'c', 'b'])
    expect(t.status().b).toBe('running')
    expect(t.queue.busy).toBe(true)

    t.call('b').resolve('url-b')
    await flush()
    expect(t.delivered).toEqual(['url-a', 'url-c', 'url-b'])
    expect(t.status()).toEqual({ a: 'done', b: 'done', c: 'done' })
  })

  it('does not retry unusable files or files that did not fail', async () => {
    const t = setup()
    t.queue.add(t.files('a', 'b'))
    t.call('a').reject(new Unusable())
    await flush()

    const [a, b] = t.jobs()
    t.queue.retry(a.id)
    t.queue.retry(b.id)
    t.queue.retry('unknown')
    expect(t.calls).toHaveLength(2)
    expect(t.status()).toEqual({ a: 'failed', b: 'running' })
  })

  it('hands files over in the order they were added', async () => {
    const t = setup()
    t.queue.add(t.files('a', 'b', 'c'))

    t.call('c').resolve('url-c')
    t.call('b').resolve('url-b')
    await flush()
    expect(t.delivered).toEqual([])
    expect(t.status()).toEqual({ a: 'running', b: 'done', c: 'done' })

    t.call('a').resolve('url-a')
    await flush()
    expect(t.delivered).toEqual(['url-a', 'url-b', 'url-c'])
  })

  it('does not let a failed file hold back the files after it', async () => {
    const t = setup()
    t.queue.add(t.files('a', 'b'))
    t.call('b').resolve('url-b')
    t.call('a').reject(new Error('offline'))
    await flush()
    expect(t.delivered).toEqual(['url-b'])
  })

  it('puts a retried file behind the files still on their way', async () => {
    const t = setup(2)
    t.queue.add(t.files('a', 'b', 'c'))
    t.call('a').reject(new Error('offline'))
    await flush()
    // c started in a's place; b is still running.
    t.queue.retry(t.jobs()[0].id)
    expect(t.jobs().map((job) => job.name)).toEqual(['b', 'c', 'a'])

    t.call('c').resolve('url-c')
    await flush()
    t.call('a').resolve('url-a')
    await flush()
    expect(t.delivered).toEqual([])

    t.call('b').resolve('url-b')
    await flush()
    expect(t.delivered).toEqual(['url-b', 'url-c', 'url-a'])
  })

  it('reports progress of running files, clamped to 0 to 1', async () => {
    const t = setup()
    t.queue.add(t.files('a'))
    t.call('a').onProgress(0.42)
    expect(t.jobs()[0].progress).toBe(0.42)
    t.call('a').onProgress(7)
    expect(t.jobs()[0].progress).toBe(1)
    t.call('a').onProgress(Number.NaN)
    expect(t.jobs()[0].progress).toBe(1)

    t.call('a').reject(new Error('offline'))
    await flush()
    t.call('a').onProgress(0.5)
    expect(t.jobs()[0]).toMatchObject({ status: 'failed', progress: 0 })
  })

  it('treats a run that throws synchronously as a failed file', async () => {
    const queue = new UploadQueue<string, string>({
      concurrency: 3,
      run: () => {
        throw new Error('boom')
      },
      onDone: () => {},
      onChange: () => {},
      describeError: () => ({ message: 'Chyba.', retryable: true }),
    })
    queue.add([{ name: 'a', file: 'a' }])
    await flush()
    expect(queue.jobs[0]).toMatchObject({ status: 'failed', error: 'Chyba.' })
  })

  it('drops finished jobs when a new batch starts, but keeps failed ones', async () => {
    const t = setup()
    t.queue.add(t.files('a', 'b'))
    t.call('a').resolve('url-a')
    t.call('b').reject(new Error('offline'))
    await flush()

    t.queue.add(t.files('c'))
    expect(t.jobs().map((job) => job.name)).toEqual(['b', 'c'])
  })

  it('dismisses failed jobs only', async () => {
    const t = setup()
    t.queue.add(t.files('a', 'b'))
    t.call('a').reject(new Error('offline'))
    await flush()

    const [a, b] = t.jobs()
    t.queue.dismiss(b.id)
    t.queue.dismiss(a.id)
    expect(t.jobs().map((job) => job.name)).toEqual(['b'])
  })
})
