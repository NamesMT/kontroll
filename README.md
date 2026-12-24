# kontroll ![TypeScript](https://img.shields.io/badge/♡-%23007ACC.svg?logo=typescript&logoColor=white)

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![Codecov][codecov-src]][codecov-href]
[![License][license-src]][license-href]
[![Bundlejs][bundlejs-src]][bundlejs-href]

**kontroll** ("control") is a tiny, dead-simple package for function behavior controls like debounce, countdown, throttle (limit).

## Features

- **Self-explained**: for real, every functions and options have TSDoc comments to explain their behavior plus examples at a **hover** *(based on your IDE)*, apart from the already intuitive logic path.
  - [![jsDocs.io][jsDocs-src]][jsDocs-href]
- **Clearable**: you can stop pending timers by calling the returned clearer function or use the `clear(key)` function.
  Clearing a running callback does not interrupt it. You can reuse its key immediately without the old callback cancelling the new timer.
  A returned clearer only cancels its own timer. Use `clear(key)` to cancel the current timer after rescheduling.
- **Flushable**: `await flush(key)` runs the pending call now and waits for its work, for example before a page or process ends.
- **Trailing calls**: with `trailing: true`, the latest queued callback runs once the throttle window has elapsed and the leading callback has settled.
- **Promise aware**: a key's callback never overlaps its own unfinished promise, unless you clear the key.
  A `debounce` or `countdown` call made while the callback is running gets its own timer and waits for that work, so the last call is not lost. `throttle` drops such calls unless you pass `trailing: true`.
- **Never early**: a `countdown` called during a `throttle` or leading `debounce` window runs after its own delay, and not before that window ends. If a trailing call is already queued, the countdown is dropped, or takes its place with `replace: true`.
- **Errors**: pass `onError` to receive what a callback throws or rejects with. Delayed callbacks run on their own, so without it their errors become unhandled rejections, which stop Node by default.

## Usage

### Install package:
```sh
# npm
npm install kontroll

# yarn
yarn add kontroll

# pnpm (recommended)
pnpm install kontroll
```

### Import and use:

```js
// This package exports ESM only.
import {
  clear,
  countdown, // Can be understand as throttle no leading (execute at end of throttle instead of lead)
  debounce,
  flush,
  getInstance,
  throttle,
} from 'kontroll'

const doSum = (...numbers) => console.log(numbers.reduce((acc, cur) => acc + cur, 0))
const createDoSum = (...numbers) => () => doSum(...numbers)

const clearCountdown = countdown(1000, createDoSum(1, 2), { key: 'defined', replace: false })
const clearDebounce = debounce(1000, createDoSum(3, 4), { key: 34, leading: false })
const resetThrottle = throttle(1000, createDoSum(5, 6), { key: 'limited', trailing: false })

const debounceInstance = getInstance(34) // { timer: Timeout, callback: <fn> }, plus `finishing: true` once the callback is running

await flush(34) // runs the debounced call now, without waiting for the timer
```

## **Notice**

### `key` behavior

Every call needs a `key`. Calls with the same key share the same timer, whichever control they are passed to.

Use one key per thing being controlled, so that two documents, users or requests do not replace each other's calls. The key can be created on the fly and is released once its timer and work are done:
```js
function onEdit(doc) {
  debounce(500, () => save(doc), { key: `save-${doc.id}` })
}
```

Delays are capped at 2147483647 ms (about 24.8 days), the longest a timer supports.

Note: the storage to check the key is set globally, if you use `kontroll` in your library, you should prefix the key with your package name.

## Upgrading from 1.x

- **`key` is required.** It used to default to the callback's source. Calls without one now throw.
  ```js
  debounce(500, () => save(doc)) // 1.x
  debounce(500, () => save(doc), { key: `save-${doc.id}` }) // 2.x
  ```
- **`clear` only takes a key.** In plain JS, passing a callback silently clears nothing.
  ```js
  clear(callback) // 1.x
  clear('my-key') // 2.x
  ```
- **`debounce` and `countdown` calls made while the key's callback is still running after its timer or window ended are no longer dropped.** They run after it, once their own delay has passed.
  A `debounce`, or a `countdown` with `replace: true`, also takes the place of a queued trailing call.
  A callback that schedules itself therefore repeats, even if it is synchronous. To drop such calls as before:
  ```js
  debounce(500, save, { key }) // 1.x
  if (!getInstance(key)?.finishing) // 2.x
    debounce(500, save, { key })
  ```
- **`countdown` calls made during a `throttle` or leading `debounce` window are no longer dropped**, unless a trailing call is queued. They run after their own delay and hold the key until then, so later `throttle` calls are dropped for that long.
  With `replace: true`, such a call used to run when the window ended, however long its own delay was. To drop calls without `replace` whenever the key is in use, as before:
  ```js
  countdown(1000, save, { key }) // 1.x
  if (!getInstance(key)) // 2.x
    countdown(1000, save, { key })
  ```
- **If delayed work and its queued trailing call both fail, both errors are reported.** 1.x hid the first.

Tests with fake timers must fake `performance` together with `setTimeout`, as Vitest does by default since version 3.

## Releasing

Run `pnpm install` before checking a version locally. Use a higher SemVer without a leading `v` or build metadata. For example, `1.0.0-rc.10` follows `1.0.0-rc.2`.

Prereleases are marked on GitHub and published to npm under `next`, leaving `latest` unchanged.

If npm publication fails after the GitHub release, check npm for the exact version and any pending approvals. Once you confirm the upload failed, dispatch **Release** on `main` with the same version and **publish-only**. Select **dry-run** as well to check the retry without uploading. Only the release workflow and repository URL may differ from the tag.

Releases are version-first and manual:

1. Go to **Actions → Release → Run workflow** on GitHub.
2. Enter the version to ship, without a leading `v` (e.g. `1.3.0`), and run it. Enable **dry-run** to stop before pushing, releasing and publishing.

The workflow validates the version against `package.json`, lints/type-checks/tests with `pnpm run check`, builds, then lets [changelogen](https://github.com/unjs/changelogen) bump `package.json`, write `CHANGELOG.md`, commit and tag `v<version>`. It pushes the commit and tag, creates the GitHub release from the generated changelog section, and publishes to npm with provenance over OIDC trusted publishing.

**A pushed tag publishes nothing** — this workflow is the only publish path. One-time setup: publish the package once by hand (npm only lets you configure a trusted publisher for a package that already exists), then add this repository and the `release.yml` workflow as a trusted publisher on npmjs.com.

Locally, `pnpm run release:check 1.3.0` validates a version against `package.json`, and `pnpm run release:preview` prints the changelog the next release would get.

## License

[MIT](./LICENSE) License © 2024 [NamesMT](https://github.com/NamesMT)

<!-- Badges -->

[npm-version-src]: https://img.shields.io/npm/v/kontroll?labelColor=18181B&color=F0DB4F
[npm-version-href]: https://npmjs.com/package/kontroll
[npm-downloads-src]: https://img.shields.io/npm/dm/kontroll?labelColor=18181B&color=F0DB4F
[npm-downloads-href]: https://npmjs.com/package/kontroll
[codecov-src]: https://img.shields.io/codecov/c/gh/namesmt/kontroll/main?labelColor=18181B&color=F0DB4F
[codecov-href]: https://codecov.io/gh/namesmt/kontroll
[license-src]: https://img.shields.io/github/license/namesmt/kontroll.svg?labelColor=18181B&color=F0DB4F
[license-href]: https://github.com/namesmt/kontroll/blob/main/LICENSE
[bundlejs-src]: https://img.shields.io/bundlejs/size/kontroll?labelColor=18181B&color=F0DB4F
[bundlejs-href]: https://bundlejs.com/?q=kontroll
[jsDocs-src]: https://img.shields.io/badge/Check_out-jsDocs.io---?labelColor=18181B&color=F0DB4F
[jsDocs-href]: https://www.jsdocs.io/package/kontroll
