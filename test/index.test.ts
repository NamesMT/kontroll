import type { Mock } from 'vitest'
import { setTimeout } from 'node:timers/promises'
import { clear, countdown, debounce, flush, getInstance, throttle } from '#src/index.js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Note: JS timers are not 100% accurate, so the tests use generous wait margins
// (e.g. `await setTimeout(110)` for a 100 ms countdown) and unique keys per test
// to keep them isolated and avoid random failures.

describe.concurrent('basic', async () => {
  // Basic callback tests (using key)
  it('should countdown', async () => {
    let maybeIncreased = 1
    const increase = () => ++maybeIncreased

    const shadowValue = maybeIncreased
    countdown(100, increase, { key: 'basicCountdown' })
    await setTimeout(110)
    expect(maybeIncreased).toBe(shadowValue + 1)
  })

  // Basic callback test
  it('should debounce', async () => {
    let maybeIncreased = 1
    const increase = () => ++maybeIncreased

    const shadowValue = maybeIncreased
    debounce(100, increase, { key: 'basicDebounce' })
    await setTimeout(110)
    expect(maybeIncreased).toBe(shadowValue + 1)
  })

  // Basic callback test
  it('should throttle', async () => {
    let maybeIncreased = 1
    const increase = () => ++maybeIncreased

    const shadowValue = maybeIncreased
    throttle(100, increase, { key: 'basicThrottle' })
    await setTimeout(110)
    expect(maybeIncreased).toBe(shadowValue + 1)
  })

  // Try to increase but clear the timer using returned clearer
  it('should clear using returned clearer', async () => {
    let maybeIncreased = 1
    const increase = () => ++maybeIncreased

    const shadowValue = maybeIncreased
    const clearer = countdown(100, increase, { key: 'clearer' })
    clearer()
    await setTimeout(100)
    expect(maybeIncreased).toBe(shadowValue)
  })

  it('should clear() via key', async () => {
    let maybeIncreased = 1
    const increase = () => ++maybeIncreased

    const shadowValue = maybeIncreased
    countdown(100, increase, { key: 'clear' })
    clear('clear')
    await setTimeout(100)
    expect(maybeIncreased).toBe(shadowValue)
  })

  it('should getInstance - debounce', async () => {
    debounce(1, async () => await setTimeout(100), { key: '1sec' })
    await setTimeout(50)
    expect(getInstance('1sec')).toMatchObject({
      finishing: true,
    })
  })

  it('should getInstance - throttle 1', async () => {
    throttle(1, async () => await setTimeout(100), { key: '1sec t1' })
    await setTimeout(50)
    expect(getInstance('1sec t1')).toMatchObject({
      finishing: true,
    })
  })

  it('should getInstance - throttle 2', async () => {
    throttle(1000, async () => await setTimeout(100), { key: '1sec t2' })
    await setTimeout(50)
    const instance = getInstance('1sec t2')
    expect(instance).toBeDefined()
    expect(instance?.finishing).toBe(undefined)
  })
})

describe('advanced', () => {
  // Each test uses a unique explicit `key` so timers are isolated from one another,
  // and waits use generous margins so the (imprecise) JS timers always settle reliably.

  it('countdown', async () => {
    let maybeIncreased = 1
    const makeIncreaseBy = (num: number) => () => maybeIncreased += num

    const shadowValue = maybeIncreased
    countdown(100, makeIncreaseBy(1), { key: 'advanced-countdown' }) // countdown +1, timer 100
    await setTimeout(40) // timer 40
    countdown(100, makeIncreaseBy(2), { key: 'advanced-countdown' }) // drop countdown +2
    expect(maybeIncreased).toBe(shadowValue)

    await setTimeout(120) // timer done, countdown +1
    expect(maybeIncreased).toBe(shadowValue + 1)
  })

  it('countdown replace', async () => {
    let maybeIncreased = 1
    const makeIncreaseBy = (num: number) => () => maybeIncreased += num

    const shadowValue = maybeIncreased
    countdown(100, makeIncreaseBy(1), { key: 'advanced-countdown-replace' }) // countdown +1, timer 100
    await setTimeout(40) // timer 40
    countdown(100, makeIncreaseBy(2), { key: 'advanced-countdown-replace', replace: true }) // replace countdown +2
    expect(maybeIncreased).toBe(shadowValue)

    await setTimeout(120) // timer done, countdown +2
    expect(maybeIncreased).toBe(shadowValue + 2)
  })

  it('debounce', async () => {
    let maybeIncreased = 1
    const makeIncreaseBy = (num: number) => () => maybeIncreased += num

    const shadowValue = maybeIncreased
    debounce(100, makeIncreaseBy(1), { key: 'advanced-debounce' }) // bounce +1, timer 100
    await setTimeout(40) // timer 40
    debounce(100, makeIncreaseBy(2), { key: 'advanced-debounce' }) // reset bounce +2, timer 100
    expect(maybeIncreased).toBe(shadowValue)

    await setTimeout(60) // timer 60 (still before the reset timer)
    expect(maybeIncreased).toBe(shadowValue)

    await setTimeout(80) // timer done, bounce +2
    expect(maybeIncreased).toBe(shadowValue + 2)
  })

  it('debounce - promise aware', async () => {
    let maybeIncreased = 1
    const makeIncreaseBy = (num: number) => () => maybeIncreased += num

    const shadowValue = maybeIncreased
    debounce(100, async () => {
      await setTimeout(300)
      return makeIncreaseBy(1)()
    }, { key: 'advanced-debounce-promise' }) // bounce +1, timer 100 + promise 300
    await setTimeout(40) // timer 40 + promise 300
    expect(maybeIncreased).toBe(shadowValue)

    await setTimeout(120) // timer fired, promise still pending
    debounce(100, async () => {
      await setTimeout(300)
      return makeIncreaseBy(1)()
    }, { key: 'advanced-debounce-promise' }) // queued behind the running promise
    expect(maybeIncreased).toBe(shadowValue)

    await setTimeout(340) // promise settled, done bounce +1
    expect(maybeIncreased).toBe(shadowValue + 1)

    await setTimeout(340) // done queued bounce +1
    expect(maybeIncreased).toBe(shadowValue + 2)
  })

  it('debounce leading', async () => {
    let maybeIncreased = 1
    const makeIncreaseBy = (num: number) => () => maybeIncreased += num

    const shadowValue = maybeIncreased
    debounce(100, makeIncreaseBy(1), { key: 'advanced-debounce-leading', leading: true }) // done lead bounce +1, timer 100
    await setTimeout(40) // timer 40
    debounce(100, makeIncreaseBy(2), { key: 'advanced-debounce-leading', leading: true }) // reset bounce +2, timer 100
    expect(maybeIncreased).toBe(shadowValue + 1)

    await setTimeout(60) // timer 60 (still before the reset timer)
    expect(maybeIncreased).toBe(shadowValue + 1)

    await setTimeout(80) // timer done, done bounce +2
    expect(maybeIncreased).toBe(shadowValue + 1 + 2)
  })

  it('throttle', async () => {
    let maybeIncreased = 1
    const makeIncreaseBy = (num: number) => () => maybeIncreased += num

    const shadowValue = maybeIncreased
    throttle(100, makeIncreaseBy(1), { key: 'advanced-throttle' }) // done throttle +1, timer 100
    expect(maybeIncreased).toBe(shadowValue + 1)
    await setTimeout(40) // timer 40
    throttle(100, makeIncreaseBy(2), { key: 'advanced-throttle' }) // drop throttle +2
    expect(maybeIncreased).toBe(shadowValue + 1)

    await setTimeout(120) // timer done
    expect(maybeIncreased).toBe(shadowValue + 1)
  })

  it('throttle trailing', async () => {
    let maybeIncreased = 1
    const makeIncreaseBy = (num: number) => () => maybeIncreased += num

    const shadowValue = maybeIncreased
    expect(maybeIncreased).toBe(shadowValue)
    throttle(100, makeIncreaseBy(1), { key: 'advanced-throttle-trailing' }) // done throttle +1, timer 100
    expect(maybeIncreased).toBe(shadowValue + 1)
    await setTimeout(40) // timer 40
    throttle(100, makeIncreaseBy(2), { key: 'advanced-throttle-trailing', trailing: true }) // trail throttle +2
    expect(maybeIncreased).toBe(shadowValue + 1)

    await setTimeout(120) // timer done, done trail throttle +2, timer 100
    expect(maybeIncreased).toBe(shadowValue + 1 + 2)

    throttle(100, makeIncreaseBy(1), { key: 'advanced-throttle-trailing' }) // drop throttle +1
    expect(maybeIncreased).toBe(shadowValue + 1 + 2)
  })
})

it('treats inherited object names as available timer keys', () => {
  expect(getInstance('constructor')).toBeUndefined()
  const cancel = countdown(500, () => {}, { key: 'constructor' })
  expect(getInstance('constructor')?.timer).toBeDefined()
  cancel()
})

it('does not let a completed callback cancel a replacement timer', async () => {
  vi.useFakeTimers()
  const key = Symbol('reused')
  try {
    const task = Promise.withResolvers<void>()
    countdown(1, () => task.promise, { key })
    await vi.advanceTimersByTimeAsync(1)
    clear(key)
    const next = vi.fn()
    countdown(10, next, { key })
    task.resolve()
    await vi.advanceTimersByTimeAsync(10)
    expect(next).toHaveBeenCalledOnce()
  }
  finally {
    clear(key)
    vi.useRealTimers()
  }
})

describe('timer ownership', () => {
  const key = Symbol('timer')
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => {
    clear(key)
    vi.useRealTimers()
  })

  it('ignores a stale clearer after debounce reschedules', async () => {
    const first = debounce(5, vi.fn(), { key })
    const next = vi.fn()
    debounce(10, next, { key })
    first()
    await vi.advanceTimersByTimeAsync(10)
    expect(next).toHaveBeenCalledOnce()
  })

  it('uses the latest trailing call received while waiting for async work', async () => {
    const work = Promise.withResolvers<void>()
    const earlier = vi.fn()
    const latest = vi.fn()
    const cancel = throttle(5, () => work.promise, { key })
    throttle(5, earlier, { key, trailing: true })
    await vi.advanceTimersByTimeAsync(5)
    throttle(5, latest, { key, trailing: true })
    expect(latest).not.toHaveBeenCalled()
    work.resolve()
    await vi.advanceTimersByTimeAsync(0)
    expect(earlier).not.toHaveBeenCalled()
    expect(latest).toHaveBeenCalledOnce()
    cancel()
    expect(getInstance(key)).toBeDefined()
  })

  it('reserves the key before a leading callback can call back into throttle', () => {
    const nested = vi.fn()
    throttle(5, () => { throttle(5, nested, { key }) }, { key })
    expect(nested).not.toHaveBeenCalled()
  })

  it('releases the key after a synchronous exception', () => {
    expect(() => throttle(5, () => { throw new Error('failed') }, { key })).toThrow('failed')
    expect(getInstance(key)).toBeUndefined()
  })
})

describe('leading debounce with async work', () => {
  const key = Symbol('leading')
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => {
    clear(key)
    vi.useRealTimers()
  })

  it('waits for the leading work before running a later call', async () => {
    const work = Promise.withResolvers<void>()
    const next = vi.fn()
    debounce(5, () => work.promise, { key, leading: true })
    debounce(5, next, { key, leading: true })
    await vi.advanceTimersByTimeAsync(20)
    expect(next).not.toHaveBeenCalled()
    work.resolve()
    await vi.advanceTimersByTimeAsync(0)
    expect(next).toHaveBeenCalledOnce()
  })

  it('keeps only the latest call received while waiting', async () => {
    const work = Promise.withResolvers<void>()
    const earlier = vi.fn()
    const latest = vi.fn()
    debounce(5, () => work.promise, { key, leading: true })
    debounce(5, earlier, { key })
    await vi.advanceTimersByTimeAsync(20)
    debounce(5, latest, { key })
    await vi.advanceTimersByTimeAsync(20)
    expect(latest).not.toHaveBeenCalled()
    work.resolve()
    await vi.advanceTimersByTimeAsync(0)
    expect(earlier).not.toHaveBeenCalled()
    expect(latest).toHaveBeenCalledOnce()
  })

  it('can clear a call that is waiting', async () => {
    const work = Promise.withResolvers<void>()
    const next = vi.fn()
    debounce(5, () => work.promise, { key, leading: true })
    const cancel = debounce(5, next, { key })
    await vi.advanceTimersByTimeAsync(20)
    cancel()
    work.resolve()
    await vi.advanceTimersByTimeAsync(0)
    expect(next).not.toHaveBeenCalled()
  })

  it('waits for the leading work before a countdown replacement', async () => {
    const work = Promise.withResolvers<void>()
    const next = vi.fn()
    throttle(5, () => work.promise, { key })
    countdown(5, next, { key, replace: true })
    await vi.advanceTimersByTimeAsync(20)
    expect(next).not.toHaveBeenCalled()
    work.resolve()
    await vi.advanceTimersByTimeAsync(0)
    expect(next).toHaveBeenCalledOnce()
  })

  it('runs a later call synchronously with the timer after synchronous leading work', () => {
    const next = vi.fn()
    debounce(5, () => {}, { key, leading: true })
    debounce(5, next, { key })
    vi.advanceTimersByTime(5)
    expect(next).toHaveBeenCalledOnce()
  })
})

describe('leading rejections', () => {
  const key = Symbol('rejection')
  const report = vi.fn()
  let previous: NodeJS.UnhandledRejectionListener[]
  beforeEach(() => {
    report.mockClear()
    previous = process.listeners('unhandledRejection')
    process.removeAllListeners('unhandledRejection')
    process.on('unhandledRejection', report)
  })
  afterEach(() => {
    process.off('unhandledRejection', report)
    previous.forEach(listener => process.on('unhandledRejection', listener))
    clear(key)
  })

  it('reports a rejected leading call once, before the window ends', async () => {
    throttle(30, async () => { throw new Error('leading') }, { key })
    await setTimeout(10)
    expect(report).toHaveBeenCalledOnce()
    await setTimeout(50)
    expect(getInstance(key)).toBeUndefined()
    expect(report).toHaveBeenCalledOnce()
  })

  it('reports what a trailing call throws, and releases the key', async () => {
    throttle(5, () => {}, { key })
    throttle(5, () => { throw new Error('trailing') }, { key, trailing: true })
    await setTimeout(50)
    expect(report).toHaveBeenCalledOnce()
    expect(getInstance(key)).toBeUndefined()
  })

  it('reports a leading rejection after the key was cleared', async () => {
    throttle(30, async () => {
      await setTimeout(5)
      throw new Error('leading')
    }, { key })
    clear(key)
    await setTimeout(50)
    expect(report).toHaveBeenCalledOnce()
  })
})

it.each([countdown, debounce, throttle])('$name rejects a missing key', (control) => {
  const callback = vi.fn()
  // @ts-expect-error options are required
  expect(() => control(1, callback)).toThrow('`key` is required')
  // @ts-expect-error `key` is required
  expect(() => control(1, callback, {})).toThrow('`key` is required')
  expect(() => control(1, callback, { key: undefined! })).toThrow('`key` is required')
  expect(callback).not.toHaveBeenCalled()
})

describe('long delays', () => {
  const key = Symbol('long')
  afterEach(() => { clear(key) })

  it.each([3_000_000_000, Number.POSITIVE_INFINITY])('does not fire a %d ms timer at once', async (ms) => {
    const callback = vi.fn()
    countdown(ms, callback, { key })
    await setTimeout(20)
    expect(callback).not.toHaveBeenCalled()
  })
})

describe('calls received during async work', () => {
  const key = Symbol('during')
  let work: PromiseWithResolvers<void>
  beforeEach(() => {
    vi.useFakeTimers()
    work = Promise.withResolvers<void>()
  })
  afterEach(() => {
    clear(key)
    vi.useRealTimers()
  })

  it('debounce runs only the latest one, after the work', async () => {
    const earlier = vi.fn()
    const latest = vi.fn()
    debounce(5, () => work.promise, { key })
    await vi.advanceTimersByTimeAsync(5)
    debounce(5, earlier, { key })
    await vi.advanceTimersByTimeAsync(20)
    debounce(5, latest, { key, leading: true })
    await vi.advanceTimersByTimeAsync(20)
    expect(latest).not.toHaveBeenCalled()
    work.resolve()
    await vi.advanceTimersByTimeAsync(0)
    expect(earlier).not.toHaveBeenCalled()
    expect(latest).toHaveBeenCalledOnce()
    expect(getInstance(key)).toBeUndefined()
  })

  it('debounce still waits its full delay when the work ends early', async () => {
    const next = vi.fn()
    debounce(5, () => work.promise, { key })
    await vi.advanceTimersByTimeAsync(5)
    debounce(5, next, { key })
    work.resolve()
    await vi.advanceTimersByTimeAsync(4)
    expect(next).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(next).toHaveBeenCalledOnce()
  })

  it.each([false, true])('countdown with replace: %s starts a new countdown', async (replace) => {
    const first = vi.fn()
    const second = vi.fn()
    countdown(5, () => work.promise, { key })
    await vi.advanceTimersByTimeAsync(5)
    countdown(5, first, { key, replace })
    countdown(5, second, { key, replace })
    await vi.advanceTimersByTimeAsync(20)
    expect(first).not.toHaveBeenCalled()
    expect(second).not.toHaveBeenCalled()
    work.resolve()
    await vi.advanceTimersByTimeAsync(0)
    expect(first).toHaveBeenCalledTimes(replace ? 0 : 1)
    expect(second).toHaveBeenCalledTimes(replace ? 1 : 0)
  })

  it('keeps a call received after a leading window ended', async () => {
    const next = vi.fn()
    debounce(5, () => work.promise, { key, leading: true })
    await vi.advanceTimersByTimeAsync(20)
    debounce(5, next, { key, leading: true })
    work.resolve()
    await vi.advanceTimersByTimeAsync(5)
    expect(next).toHaveBeenCalledOnce()
  })

  it('keeps a countdown received during a throttle window', async () => {
    const next = vi.fn()
    throttle(5, () => work.promise, { key })
    countdown(5, next, { key })
    await vi.advanceTimersByTimeAsync(20)
    expect(next).not.toHaveBeenCalled()
    work.resolve()
    await vi.advanceTimersByTimeAsync(0)
    expect(next).toHaveBeenCalledOnce()
  })

  it('lets a callback schedule itself again, without overlap', async () => {
    let runs = 0
    let active = 0
    const poll = async () => {
      expect(++active).toBe(1)
      if (++runs < 3)
        countdown(5, poll, { key })
      await new Promise<void>((resolve) => { globalThis.setTimeout(resolve, 20) })
      active--
    }
    countdown(5, poll, { key })
    await vi.advanceTimersByTimeAsync(200)
    expect(runs).toBe(3)
  })
})

describe('countdown during a window', () => {
  const key = Symbol('window')
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => {
    clear(key)
    vi.useRealTimers()
  })

  it.each([
    ['throttle', false],
    ['throttle', true],
    ['leading debounce', false],
    ['leading debounce', true],
  ])('%s: never runs before its own delay, with replace: %s', (control, replace) => {
    const next = vi.fn()
    if (control === 'throttle')
      throttle(20, () => {}, { key })
    else
      debounce(20, () => {}, { key, leading: true })
    vi.advanceTimersByTime(15)
    countdown(1000, next, { key, replace })
    vi.advanceTimersByTime(999)
    expect(next).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(next).toHaveBeenCalledOnce()
  })

  it('a shorter countdown waits for the window to end', () => {
    const next = vi.fn()
    throttle(20, () => {}, { key })
    vi.advanceTimersByTime(5)
    countdown(5, next, { key })
    vi.advanceTimersByTime(14)
    expect(next).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(next).toHaveBeenCalledOnce()
  })

  it.each([5, 20])('is dropped when a trailing call is already queued, at %d ms', async (at) => {
    const trailing = vi.fn()
    const next = vi.fn()
    const work = Promise.withResolvers<void>()
    throttle(20, () => work.promise, { key })
    throttle(20, trailing, { key, trailing: true })
    await vi.advanceTimersByTimeAsync(at)
    countdown(5, next, { key })
    work.resolve()
    await vi.advanceTimersByTimeAsync(100)
    expect(trailing).toHaveBeenCalledOnce()
    expect(next).not.toHaveBeenCalled()
  })

  it('with replace, takes the place of a trailing call queued behind running work', async () => {
    const trailing = vi.fn()
    const next = vi.fn()
    const work = Promise.withResolvers<void>()
    throttle(20, () => work.promise, { key })
    throttle(20, trailing, { key, trailing: true })
    await vi.advanceTimersByTimeAsync(20)
    countdown(5, next, { key, replace: true })
    await vi.advanceTimersByTimeAsync(20)
    expect(next).not.toHaveBeenCalled()
    work.resolve()
    await vi.advanceTimersByTimeAsync(100)
    expect(next).toHaveBeenCalledOnce()
    expect(trailing).not.toHaveBeenCalled()
  })

  it.each([
    ['throttle', 200, 200],
    ['throttle', 5, 40],
    ['leading debounce', 200, 200],
  ])('with replace, takes the place of a trailing call queued in a %s window: %d ms runs after %d ms', async (control, delay, expected) => {
    const trailing = vi.fn()
    const next = vi.fn()
    if (control === 'throttle')
      throttle(50, () => {}, { key })
    else
      debounce(50, () => {}, { key, leading: true })
    throttle(50, trailing, { key, trailing: true })
    await vi.advanceTimersByTimeAsync(10)
    countdown(delay, next, { key, replace: true })
    await vi.advanceTimersByTimeAsync(expected - 1)
    expect(next).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(next).toHaveBeenCalledOnce()
    await vi.advanceTimersByTimeAsync(1000)
    expect(next).toHaveBeenCalledOnce()
    expect(trailing).not.toHaveBeenCalled()
  })

  it('does not wait for the timer of a flushed call', async () => {
    const next = vi.fn()
    const work = Promise.withResolvers<void>()
    debounce(1000, () => work.promise, { key })
    flush(key)
    countdown(5, next, { key })
    work.resolve()
    await vi.advanceTimersByTimeAsync(5)
    expect(next).toHaveBeenCalledOnce()
  })
})

describe('a callback that debounces itself', () => {
  const key = Symbol('self')
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => {
    clear(key)
    vi.useRealTimers()
  })

  it('repeats', async () => {
    const callback = vi.fn(() => { debounce(5, callback, { key }) })
    debounce(5, callback, { key })
    await vi.advanceTimersByTimeAsync(15)
    expect(callback).toHaveBeenCalledTimes(3)
  })

  it('runs once with the documented `finishing` guard', async () => {
    const callback = vi.fn(() => {
      if (!getInstance(key)?.finishing)
        debounce(5, callback, { key })
    })
    debounce(5, callback, { key })
    await vi.advanceTimersByTimeAsync(50)
    expect(callback).toHaveBeenCalledOnce()
  })
})

it('always exposes a callback, which for a throttle window waits for the leading work', async () => {
  const key = Symbol('callback')
  const work = Promise.withResolvers<void>()
  throttle(5, async () => { await work.promise }, { key })
  const settled = vi.fn()
  const callback: () => Promise<void> = getInstance(key)!.callback
  callback().then(settled)
  await setTimeout(5)
  expect(settled).not.toHaveBeenCalled()
  work.resolve()
  await setTimeout(5)
  expect(settled).toHaveBeenCalledOnce()
  clear(key)
})

describe('onError', () => {
  const key = Symbol('onError')
  const error = new Error('failed')
  const onError = vi.fn()
  beforeEach(() => {
    vi.useFakeTimers()
    onError.mockClear()
  })
  afterEach(() => {
    clear(key)
    vi.useRealTimers()
  })
  const rejects = async () => { throw error }
  const throws = () => { throw error }

  // An unhandled rejection fails the run, so these also check that nothing else reports the error.
  it.each([
    ['countdown', countdown, rejects],
    ['countdown', countdown, throws],
    ['debounce', debounce, rejects],
    ['debounce', debounce, throws],
    ['throttle', throttle, rejects],
    ['throttle', throttle, throws],
  ] as const)('%s passes on what the callback throws', async (_, control, callback) => {
    control(5, callback, { key, onError })
    await vi.advanceTimersByTimeAsync(5)
    expect(onError).toHaveBeenCalledExactlyOnceWith(error)
    expect(getInstance(key)).toBeUndefined()
  })

  it('covers leading and trailing calls', async () => {
    debounce(5, rejects, { key, onError, leading: true })
    throttle(5, throws, { key, onError, trailing: true })
    await vi.advanceTimersByTimeAsync(5)
    expect(onError).toHaveBeenCalledTimes(2)
  })

  it('uses the handler given with the callback that ran', async () => {
    const replaced = vi.fn()
    countdown(5, rejects, { key, onError: replaced })
    countdown(5, rejects, { key, onError, replace: true })
    await vi.advanceTimersByTimeAsync(5)
    expect(replaced).not.toHaveBeenCalled()
    expect(onError).toHaveBeenCalledOnce()
  })
})

describe('flush', () => {
  const key = Symbol('flush')
  let work: PromiseWithResolvers<void>
  let flushed: Mock<() => void>
  beforeEach(() => {
    vi.useFakeTimers()
    work = Promise.withResolvers<void>()
    flushed = vi.fn()
  })
  afterEach(() => {
    clear(key)
    vi.useRealTimers()
  })

  it.each([countdown, debounce])('runs a pending $name now and waits for its work', async (control) => {
    const callback = vi.fn(() => work.promise)
    control(1000, callback, { key })
    flush(key).then(flushed)
    flush(key)
    expect(callback).toHaveBeenCalledOnce()
    await vi.advanceTimersByTimeAsync(0)
    expect(flushed).not.toHaveBeenCalled()
    work.resolve()
    await vi.advanceTimersByTimeAsync(2000)
    expect(flushed).toHaveBeenCalledOnce()
    expect(callback).toHaveBeenCalledOnce()
    expect(getInstance(key)).toBeUndefined()
  })

  it('waits for running work, then for the call queued behind it', async () => {
    const next = Promise.withResolvers<void>()
    const callback = vi.fn(() => next.promise)
    debounce(5, () => work.promise, { key })
    await vi.advanceTimersByTimeAsync(5)
    debounce(1000, callback, { key })
    flush(key).then(flushed)
    await vi.advanceTimersByTimeAsync(0)
    expect(callback).not.toHaveBeenCalled()
    work.resolve()
    await vi.advanceTimersByTimeAsync(0)
    expect(callback).toHaveBeenCalledOnce()
    expect(flushed).not.toHaveBeenCalled()
    next.resolve()
    await vi.advanceTimersByTimeAsync(0)
    expect(flushed).toHaveBeenCalledOnce()
  })

  it('runs a queued trailing call once the leading work is done, and waits for it', async () => {
    const next = Promise.withResolvers<void>()
    const callback = vi.fn(() => next.promise)
    throttle(1000, () => work.promise, { key })
    throttle(1000, callback, { key, trailing: true })
    flush(key).then(flushed)
    await vi.advanceTimersByTimeAsync(0)
    expect(callback).not.toHaveBeenCalled()
    work.resolve()
    await vi.advanceTimersByTimeAsync(0)
    expect(callback).toHaveBeenCalledOnce()
    expect(flushed).not.toHaveBeenCalled()
    next.resolve()
    await vi.advanceTimersByTimeAsync(0)
    expect(flushed).toHaveBeenCalledOnce()
  })

  it('leaves a throttle window with nothing queued open', async () => {
    const dropped = vi.fn()
    throttle(1000, () => work.promise, { key })
    flush(key).then(flushed)
    await vi.advanceTimersByTimeAsync(0)
    expect(flushed).not.toHaveBeenCalled()
    work.resolve()
    await vi.advanceTimersByTimeAsync(0)
    expect(flushed).toHaveBeenCalledOnce()
    throttle(1000, dropped, { key })
    expect(dropped).not.toHaveBeenCalled()
  })

  it('waits for work that outlived its timer', async () => {
    debounce(5, () => work.promise, { key })
    await vi.advanceTimersByTimeAsync(5)
    flush(key).then(flushed)
    await vi.advanceTimersByTimeAsync(0)
    expect(flushed).not.toHaveBeenCalled()
    work.resolve()
    await vi.advanceTimersByTimeAsync(0)
    expect(flushed).toHaveBeenCalledOnce()
  })

  it('does not reject, errors go to onError', async () => {
    const onError = vi.fn()
    debounce(5, async () => { throw new Error('failed') }, { key, onError })
    await expect(flush(key)).resolves.toBeUndefined()
    expect(onError).toHaveBeenCalledOnce()
  })

  it('does not run a callback again when it flushes its own key', async () => {
    const callback = vi.fn(() => {
      if (callback.mock.calls.length < 3)
        flush(key)
    })
    debounce(5, callback, { key })
    await vi.advanceTimersByTimeAsync(5)
    expect(callback).toHaveBeenCalledOnce()
  })

  it('does nothing for an unknown key', async () => {
    await expect(flush(key)).resolves.toBeUndefined()
  })
})
