/**
 * Upload queue of the gallery editor. Plain TypeScript, no React and no browser APIs, so the
 * rules are unit tested:
 *
 * - at most `concurrency` files run at once; the rest wait in the order they were added;
 * - a failed file never stops the others, and can be retried on its own;
 * - finished files are handed over (`onDone`) in the order they were added, so photos land in
 *   the grid in that order even when a later file finishes first. A failed file does not hold
 *   back the ones after it; when a retry succeeds, it is handed over at that point.
 */

export type JobStatus = 'queued' | 'running' | 'done' | 'failed'

export type UploadJob = {
  id: string
  name: string
  status: JobStatus
  /** 0 to 1 while running; 1 when done. */
  progress: number
  /** Czech message of the last failure. */
  error: string | null
  /** Whether trying again can help (network, server), as opposed to a file that is unusable. */
  retryable: boolean
}

export type JobFailure = { message: string; retryable: boolean }

type Entry<F, R> = {
  job: UploadJob
  /** Released once the file is uploaded. */
  file: F | null
  result: R | undefined
  delivered: boolean
}

export type UploadQueueOptions<F, R> = {
  concurrency: number
  run: (file: F, onProgress: (fraction: number) => void) => Promise<R>
  /** One finished file, in the order the files were added. */
  onDone: (result: R, job: UploadJob) => void
  /** Any change of the jobs (status, progress), with a fresh copy of the list. */
  onChange: (jobs: UploadJob[]) => void
  /** Turns whatever `run` threw into a message for the editor. */
  describeError: (error: unknown) => JobFailure
  /** Id of a new job; tests pass a counter. */
  createId?: () => string
}

let fallbackId = 0

export class UploadQueue<F, R> {
  private entries: Entry<F, R>[] = []
  private running = 0
  private readonly options: UploadQueueOptions<F, R>

  constructor(options: UploadQueueOptions<F, R>) {
    if (!(options.concurrency >= 1)) throw new Error('concurrency must be at least 1')
    this.options = options
  }

  get jobs(): UploadJob[] {
    return this.entries.map((entry) => ({ ...entry.job }))
  }

  /** Files are waiting or uploading. */
  get busy(): boolean {
    return this.entries.some(
      (entry) => entry.job.status === 'queued' || entry.job.status === 'running',
    )
  }

  /** Queues files behind the ones already waiting. Jobs finished before are dropped. */
  add(files: { name: string; file: F }[]): void {
    if (files.length === 0) return
    if (!this.busy) this.entries = this.entries.filter((entry) => entry.job.status === 'failed')
    const createId = this.options.createId ?? (() => `upload-${++fallbackId}`)
    for (const { name, file } of files) {
      this.entries.push({
        job: {
          id: createId(),
          name,
          status: 'queued',
          progress: 0,
          error: null,
          retryable: true,
        },
        file,
        result: undefined,
        delivered: false,
      })
    }
    this.pump()
    this.emit()
  }

  /**
   * Queues a failed file again, behind everything else: it is handed over after the files that
   * are still on their way. Unusable files (not retryable) stay failed.
   */
  retry(id: string): void {
    const entry = this.find(id)
    if (!entry || entry.job.status !== 'failed' || !entry.job.retryable || !entry.file) return
    entry.job = { ...entry.job, status: 'queued', progress: 0, error: null }
    this.entries = [...this.entries.filter((other) => other !== entry), entry]
    this.pump()
    this.emit()
  }

  /** Removes a failed file from the list. */
  dismiss(id: string): void {
    const entry = this.find(id)
    if (!entry || entry.job.status !== 'failed') return
    this.entries = this.entries.filter((other) => other !== entry)
    this.emit()
  }

  private find(id: string): Entry<F, R> | undefined {
    return this.entries.find((entry) => entry.job.id === id)
  }

  private emit() {
    this.options.onChange(this.jobs)
  }

  /** Starts waiting files, oldest first, until `concurrency` run. */
  private pump() {
    for (const entry of this.entries) {
      if (this.running >= this.options.concurrency) return
      if (entry.job.status === 'queued') this.start(entry)
    }
  }

  private start(entry: Entry<F, R>) {
    const file = entry.file as F
    entry.job = { ...entry.job, status: 'running', progress: 0 }
    this.running++

    const onProgress = (fraction: number) => {
      if (entry.job.status !== 'running' || !Number.isFinite(fraction)) return
      const progress = Math.min(1, Math.max(0, fraction))
      if (progress === entry.job.progress) return
      entry.job = { ...entry.job, progress }
      this.emit()
    }

    let task: Promise<R>
    try {
      task = this.options.run(file, onProgress)
    } catch (error) {
      task = Promise.reject(error)
    }

    task.then(
      (result) => {
        entry.job = { ...entry.job, status: 'done', progress: 1, error: null }
        entry.result = result
        entry.file = null
        this.settle()
      },
      (error: unknown) => {
        const failure = this.options.describeError(error)
        entry.job = {
          ...entry.job,
          status: 'failed',
          progress: 0,
          error: failure.message,
          retryable: failure.retryable,
        }
        this.settle()
      },
    )
  }

  private settle() {
    this.running--
    this.deliver()
    this.pump()
    this.emit()
  }

  /** Hands over finished files in order, up to the first one still waiting or running. */
  private deliver() {
    for (const entry of this.entries) {
      const { status } = entry.job
      if (status === 'queued' || status === 'running') return
      if (status === 'done' && !entry.delivered) {
        entry.delivered = true
        this.options.onDone(entry.result as R, { ...entry.job })
      }
    }
  }
}
