type Fn<T = void> = () => T
type FnWithArgs<T = void> = (...args: any) => T

export interface KontrollStore {
  [x: PropertyKey]: KontrollInstance
}

export interface KontrollInstance {
  timer: ReturnType<typeof setTimeout>
  callback: Fn<any | Promise<any>>
  trailing?: [FnWithArgs, ...any]
  finishing?: boolean
  /** Settles, never rejects, once this instance's leading call is done. */
  running?: Promise<void>
  /** Leading work of the instance this one replaced, the callback waits for it. */
  after?: Promise<void>
}

const keyStore: KontrollStore = Object.create(null)

function deriveKey(callback: Fn): string {
  const source = callback.toString()
  // Every bound function has the same source, so only the name tells them apart.
  return /\{\s*\[native code\]\s*\}$/.test(source) ? `${callback.name}:${source}` : source
}

export function clear(callback: Fn): void
export function clear(key: keyof KontrollStore): void
export function clear(keyable: Fn | keyof KontrollStore) {
  const key = typeof keyable === 'function' ? deriveKey(keyable) : keyable
  if (keyStore[key]) {
    clearTimeout(keyStore[key].timer)
    delete keyStore[key]
  }
}

/**
 * Returns the {@link KontrollInstance} for the given key, if exists.
 * 
 * Could be useful to check if a promise is executing and not settled.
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

function createSignal() {
  let resolve!: () => void
  const promise = new Promise<void>((r) => { resolve = r })
  return { promise, resolve }
}

async function finish(key: keyof KontrollStore, instance: KontrollInstance) {
  if (instance.after) {
    await instance.after
    // Cleared or replaced while waiting.
    if (keyStore[key] !== instance)
      return
  }

  instance.finishing = true
  try {
    await instance.callback()
  }
  finally {
    // A cleared key may already belong to a different timer.
    if (keyStore[key] === instance) {
      const trailing = instance.trailing
      clear(key)
      if (trailing)
        trailing[0](...trailing.slice(1))
    }
  }
}

/** Longest delay timers support, about 24.8 days. Anything above it would fire at once. */
const MAX_DELAY = 2 ** 31 - 1

function createTimeout(ms: number, callback: Fn, key: keyof KontrollStore, after?: Promise<void>) {
  const instance: KontrollInstance = {
    timer: setTimeout(() => { finish(key, instance) }, Math.min(ms, MAX_DELAY)),
    callback,
    after,
  }
  keyStore[key] = instance

  return createClearFn(key)
}

export interface KontrollBaseOptions {
  /**
   * Calls with the same key share one timer. Set it: the default merges every callback that has the same source,
   * whatever variables it captures and whichever control it is passed to.
   * @default string // source of the inputted callback, plus its name for bound functions
   */
  key?: keyof KontrollStore
}

export interface KontrollCountdownOptions extends KontrollBaseOptions {
  /**
   * Replaces the current timed callback
   * @default false
   */
  replace?: boolean
}
/**
 * Countdown for a period of ms then execute the first/replaced callback, based on `options.replace`.
 * 
 * Calls while the timer haven't finished are dropped.
 * 
 * ---
 * 
 * Example
 * ```
 * countdown(1000, doSum(1), { key: 'eg' })
 * // 500ms passed
 * countdown(1000, doSum(2))
 * // 500ms passed
 * // Result: 1
 * ```
 * 
 * ---
 * 
 * Example with `options.replace=true`:
 * ```
 * countdown(1000, doSum(1))
 * // 500ms passed
 * countdown(1000, doSum(2), { replace: true })
 * // 500ms passed
 * // Result: 2
 * ```
 */
export function countdown(ms: number, callback: Fn, { key = deriveKey(callback), replace }: KontrollCountdownOptions = {}) {
  const current = getInstance(key)
  if (current) {
    if (replace) {
      current.callback = callback
      current.after ??= current.running
    }

    return createClearFn(key)
  }

  return createTimeout(ms, callback, key)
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
 * If `options.leading`, execute callback immediately for initial call.
 * 
 * ---
 * 
 * Example:
 * ```
 * debounce(1000, doSum(1))
 * // 500ms passed
 * debounce(1000, doSum(2))
 * // 1000ms passed
 * // Result: 2
 * ```
 * 
 * ---
 * 
 * Example with `options.leading`:
 * ```
 * debounce(1000, doSum(1), { leading: true })
 * // Result: 1
 * // 500ms passed
 * debounce(1000, doSum(2), { leading: true }) // leading doesn't matter anymore in this timer scope
 * // 500ms passed
 * debounce(1000, doSum(3))
 * // 1000ms passed
 * // Result: 3
 * ```
 */
export function debounce(ms: number, callback: Fn, { key = deriveKey(callback), leading }: KontrollDebounceOptions = {}) {
  const current: KontrollInstance | undefined = keyStore[key]
  if (current?.finishing)
    return createClearFn(key)

  // if no pending call and leading: true, execute function immediately
  if (!current && leading)
    return throttle(ms, callback, { key })

  clear(key)
  return createTimeout(ms, callback, key, current?.running ?? current?.after)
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
 * throttle(1000, doSum(1))
 * // Result: 1
 * // 500ms passed
 * throttle(1000, doSum(2))
 * // 9999ms passed
 * // (Nothing)
 * ```
 * 
 * ---
 * 
 * Example with `options.trailing`:
 * ```
 * throttle(1000, doSum(1))
 * // Result: 1
 * // 500ms passed
 * throttle(1000, doSum(2), { trailing: true })
 * // 500ms passed
 * // Result: 2
 * // A timer is also created, so calls after that are still dropped:
 * throttle(1000, doSum(3))
 * // 9999ms passed
 * // (Nothing)
 * ```
 * 
 */
export function throttle(ms: number, callback: Fn, { key = deriveKey(callback), trailing }: KontrollThrottleOptions = {}) {
  if (keyStore[key]) {
    if (trailing)
      keyStore[key].trailing = [throttle, ms, callback, { key }]

    return createClearFn(key)
  }

  // Reserve the key before calling user code, which may re-enter or clear it.
  const { promise, resolve } = createSignal()
  const cancel = createTimeout(ms, () => promise, key)
  const instance = getInstance(key)!
  instance.running = promise
  const settle = () => {
    instance.running = undefined
    resolve()
  }
  let result: unknown
  try {
    result = callback()
  }
  catch (error) {
    cancel()
    settle()
    throw error
  }
  if (typeof (result as PromiseLike<unknown> | undefined)?.then === 'function')
    Promise.resolve(result).finally(settle) // a rejection is reported here, and only here
  else
    settle()
  return cancel
}
