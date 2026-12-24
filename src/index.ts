type Fn<T = void> = () => T

export type KontrollErrorHandler = (error: unknown) => void

export interface KontrollStore {
  [x: PropertyKey]: KontrollInstance
}

export interface KontrollInstance {
  timer: ReturnType<typeof setTimeout>
  callback: Fn<any | Promise<any>>
  /** When a throttle window ends, by `performance.now()`. Only set while its `callback` has nothing to run. */
  windowEnd?: number
  onError?: KontrollErrorHandler
  trailing?: Fn<unknown>
  /** The timer ended and the callback is running. */
  finishing?: boolean
  /** Settles, never rejects, once this instance's own running callback is done. */
  running?: Promise<void>
  /** Work started by earlier calls, the callback waits for it. */
  after?: Promise<void>
  /** Set once the timer ended or was flushed, settles when the instance is done. */
  finished?: Promise<void>
}

const keyStore: KontrollStore = Object.create(null)

/** A missing key would silently merge every caller that forgot it, so plain JS callers get an error too. */
function assertKey(options: KontrollBaseOptions) {
  if (options?.key === undefined || options.key === null)
    throw new TypeError('[kontroll] `key` is required')
}

/**
 * Cancels the pending timer for the given key. A callback that is already running is not interrupted.
 */
export function clear(key: keyof KontrollStore): void {
  const instance = getInstance(key)
  if (instance) {
    clearTimeout(instance.timer)
    delete keyStore[key]
  }
}

/**
 * Returns the {@link KontrollInstance} for the given key, if exists.
 * 
 * Could be useful to check if a promise is executing and not settled: `finishing` is set while the callback runs.
 * Once a later call has taken over the key, `after` is set instead.
 * 
 * ---
 * 
 * Example
 * ```
 * debounce(1, async () => await sleep(1000), { key: '1sec' })
 * // 500ms passed
 * getInstance('1sec')
 * // Result: `KontrollInstance` ({ timer: Timeout, callback: <fn>, finishing: true })
 * ```
 */
export function getInstance(key: keyof KontrollStore): KontrollInstance | undefined {
  return keyStore[key]
}

export type KontrollClearer = Fn
function createClearFn(key: keyof KontrollStore): KontrollClearer {
  const owner = keyStore[key]
  return () => {
    if (keyStore[key] === owner)
      clear(key)
  }
}

/** Marks the instance as running until the returned function is called. */
function markRunning(instance: KontrollInstance) {
  let resolve!: () => void
  instance.running = new Promise<void>((r) => { resolve = r })
  return () => {
    instance.running = undefined
    resolve()
  }
}

/** Without a handler the error becomes an unhandled rejection. */
function report(error: unknown, onError?: KontrollErrorHandler) {
  Promise.reject(error).catch(onError)
}

function finish(key: keyof KontrollStore, instance: KontrollInstance) {
  if (!instance.finished) {
    // Set before user code runs, so that a callback flushing its own key does not start itself again.
    let resolve!: () => void
    instance.finished = new Promise<void>((r) => { resolve = r })
    runInstance(key, instance).then(resolve)
  }
  return instance.finished
}

async function runInstance(key: keyof KontrollStore, instance: KontrollInstance) {
  if (instance.after) {
    await instance.after
    // Cleared or replaced while waiting.
    if (keyStore[key] !== instance)
      return
  }

  instance.finishing = true
  if (instance.windowEnd === undefined) {
    // Set before user code runs, so that a callback scheduling itself again waits for its own end.
    const settle = markRunning(instance)
    try {
      await instance.callback()
    }
    catch (error) {
      report(error, instance.onError)
    }
    settle()
  }
  else {
    await instance.running
  }

  // A cleared key may already belong to a different timer.
  if (keyStore[key] === instance) {
    clear(key)
    try {
      instance.trailing?.()
    }
    catch (error) {
      report(error)
    }
  }
}

/** Longest delay timers support, about 24.8 days. Anything above it would fire at once. */
const MAX_DELAY = 2 ** 31 - 1

function createTimeout(ms: number, callback: Fn, { key, onError }: KontrollBaseOptions, after?: Promise<void>) {
  const instance: KontrollInstance = {
    timer: setTimeout(() => { finish(key, instance) }, Math.min(ms, MAX_DELAY)),
    callback,
    onError,
    after,
  }
  keyStore[key] = instance

  return createClearFn(key)
}

/**
 * Runs the pending call for the given key now instead of when its timer ends, and waits until its work is done.
 *
 * Also covers a queued `trailing` call and work that is already running. A throttle window with nothing queued stays open.
 * A newer call can still replace the flushed one while it waits for earlier work; it keeps its own timer.
 *
 * The promise never rejects, use `options.onError` to receive errors. Do not await it inside the key's own callback.
 *
 * ---
 *
 * Example
 * ```
 * debounce(1000, save, { key: 'eg' })
 * await flush('eg')
 * // Result: saved, without waiting for the 1000ms
 * ```
 */
export async function flush(key: keyof KontrollStore): Promise<void> {
  const instance = getInstance(key)
  if (!instance)
    return

  if (instance.windowEnd === undefined || instance.trailing || instance.finished) {
    clearTimeout(instance.timer)
    await finish(key, instance)
  }
  // The window's leading call, or the trailing call that has just started.
  await getInstance(key)?.running
}

export interface KontrollBaseOptions {
  /**
   * Calls with the same key share one timer, whichever control they are passed to.
   *
   * Use one key per thing being controlled, such as `save-${documentId}`.
   */
  key: keyof KontrollStore
  /**
   * Receives what the callback throws or rejects with. Without it, `throttle` and leading calls throw synchronous
   * errors to the caller, and everything else becomes an unhandled rejection.
   */
  onError?: KontrollErrorHandler
}

export interface KontrollCountdownOptions extends KontrollBaseOptions {
  /**
   * Replaces the current timed callback, keeping its deadline
   *
   * A trailing call queued on a throttle window is replaced by a new countdown, with its own delay.
   * @default false
   */
  replace?: boolean
}
/**
 * Countdown for a period of ms then execute the first/replaced callback, based on `options.replace`.
 * 
 * Calls while the timer haven't finished are dropped. A call while the callback is running, or during a throttle window
 * with nothing queued, starts a new countdown, which also waits for that work or window.
 * 
 * ---
 * 
 * Example
 * ```
 * countdown(1000, doSum(1), { key: 'eg' })
 * // 500ms passed
 * countdown(1000, doSum(2), { key: 'eg' })
 * // 500ms passed
 * // Result: 1
 * ```
 * 
 * ---
 * 
 * Example with `options.replace=true`:
 * ```
 * countdown(1000, doSum(1), { key: 'eg' })
 * // 500ms passed
 * countdown(1000, doSum(2), { key: 'eg', replace: true })
 * // 500ms passed
 * // Result: 2
 * ```
 */
export function countdown(ms: number, callback: Fn, options: KontrollCountdownOptions) {
  assertKey(options)
  const { key, onError, replace } = options
  const current = getInstance(key)
  const isPending = current && !current.finishing && current.windowEnd === undefined
  if (current && (isPending || current.trailing)) {
    if (!replace)
      return createClearFn(key)

    // A pending callback keeps its deadline. A trailing call queued on a window has none, so it is replaced below.
    if (isPending) {
      current.callback = callback
      current.onError = onError
      return createClearFn(key)
    }
  }

  // Never early: neither before its own delay nor inside the throttle window it takes over.
  // Rounded up, because timers drop the fraction.
  const windowLeft = Math.ceil((current?.windowEnd ?? 0) - performance.now())
  clear(key)
  return createTimeout(Math.max(ms, windowLeft), callback, { key, onError }, current?.running)
}

export interface KontrollDebounceOptions extends KontrollBaseOptions {
  /**
   * Avoiding initial wait for first call
   * @default false
   */
  leading?: boolean
}
/**
 * Creates a timer that will execute the callback upon finish, calls while the timer haven't finished recreates the timer.
 * 
 * A call while the callback is running also creates a timer, and waits for that work, so the last call always runs.
 * A callback that debounces itself therefore repeats.
 * 
 * If `options.leading`, execute callback immediately for initial call.
 * 
 * ---
 * 
 * Example:
 * ```
 * debounce(1000, doSum(1), { key: 'eg' })
 * // 500ms passed
 * debounce(1000, doSum(2), { key: 'eg' })
 * // 1000ms passed
 * // Result: 2
 * ```
 * 
 * ---
 * 
 * Example with `options.leading`:
 * ```
 * debounce(1000, doSum(1), { key: 'eg', leading: true })
 * // Result: 1
 * // 500ms passed
 * debounce(1000, doSum(2), { key: 'eg', leading: true }) // leading doesn't matter anymore in this timer scope
 * // 500ms passed
 * debounce(1000, doSum(3), { key: 'eg' })
 * // 1000ms passed
 * // Result: 3
 * ```
 */
export function debounce(ms: number, callback: Fn, options: KontrollDebounceOptions) {
  assertKey(options)
  const { key, onError, leading } = options
  const current = getInstance(key)

  // if no pending call and leading: true, execute function immediately
  if (!current && leading)
    return throttle(ms, callback, { key, onError })

  clear(key)
  return createTimeout(ms, callback, { key, onError }, current?.running ?? current?.after)
}

export interface KontrollThrottleOptions extends KontrollBaseOptions {
  /**
   * Perform additional execution with last received arguments
   * @default false
   */
  trailing?: boolean
}
/**
 * Executes the callback, and bypass any subsequent calls for a period of ms.
 * 
 * Calls while the timer haven't finished are dropped.
 * 
 * If `options.trailing` and calls while the timer haven't finished are received,
 * 
 * an additional execution with last received arguments is performed.
 * 
 * ---
 * 
 * Example:
 * ```
 * throttle(1000, doSum(1), { key: 'eg' })
 * // Result: 1
 * // 500ms passed
 * throttle(1000, doSum(2), { key: 'eg' })
 * // 9999ms passed
 * // (Nothing)
 * ```
 * 
 * ---
 * 
 * Example with `options.trailing`:
 * ```
 * throttle(1000, doSum(1), { key: 'eg' })
 * // Result: 1
 * // 500ms passed
 * throttle(1000, doSum(2), { key: 'eg', trailing: true })
 * // 500ms passed
 * // Result: 2
 * // A timer is also created, so calls after that are still dropped:
 * throttle(1000, doSum(3), { key: 'eg' })
 * // 9999ms passed
 * // (Nothing)
 * ```
 * 
 */
export function throttle(ms: number, callback: Fn, options: KontrollThrottleOptions) {
  assertKey(options)
  const { key, onError, trailing } = options
  if (keyStore[key]) {
    if (trailing)
      keyStore[key].trailing = () => throttle(ms, callback, { key, onError })

    return createClearFn(key)
  }

  // Reserve the key before calling user code, which may re-enter or clear it.
  const cancel = createTimeout(ms, callback, { key })
  const instance = getInstance(key)!
  instance.callback = () => instance.running
  instance.windowEnd = performance.now() + Math.min(ms, MAX_DELAY)
  const settle = markRunning(instance)
  let result: unknown
  try {
    result = callback()
  }
  catch (error) {
    cancel()
    settle()
    if (!onError)
      throw error
    report(error, onError)
    return cancel
  }
  if (typeof (result as PromiseLike<unknown> | undefined)?.then === 'function')
    Promise.resolve(result).catch(error => report(error, onError)).finally(settle)
  else
    settle()
  return cancel
}
