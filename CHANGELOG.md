# Changelog


## v2.0.1

[compare changes](https://github.com/NamesMT/kontroll/compare/v2.0.0...v2.0.1)

### 🩹 Fixes

- **deps:** Update pnpm to 12.30.1 ([b426751](https://github.com/NamesMT/kontroll/commit/b426751))
- Wait a day before installing new dependency versions ([c9122a1](https://github.com/NamesMT/kontroll/commit/c9122a1))
- Give a countdown that replaces a queued trailing call its own delay ([5a9e41c](https://github.com/NamesMT/kontroll/commit/5a9e41c))

### 🤖 CI

- Run release tools from the lockfile and pin actions ([b0586b6](https://github.com/NamesMT/kontroll/commit/b0586b6))
- Pin the actions of the other workflows ([8b9c566](https://github.com/NamesMT/kontroll/commit/8b9c566))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v2.0.0

[compare changes](https://github.com/NamesMT/kontroll/compare/v1.2.4...v2.0.0)

### 🚀 Enhancements

- ⚠️  Require a key ([47327b6](https://github.com/NamesMT/kontroll/commit/47327b6))
- ⚠️  Run the last call received during async work ([f93c093](https://github.com/NamesMT/kontroll/commit/f93c093))
- Add an onError option ([7c61b5e](https://github.com/NamesMT/kontroll/commit/7c61b5e))
- Add flush to run a pending call now and wait for its work ([46ec5d5](https://github.com/NamesMT/kontroll/commit/46ec5d5))

### 🩹 Fixes

- Name the missing key when no options are passed ([6962225](https://github.com/NamesMT/kontroll/commit/6962225))
- ⚠️  Never run a countdown before its own delay ([f6caea7](https://github.com/NamesMT/kontroll/commit/f6caea7))
- Keep a countdown inside its throttle window's end and complete the upgrade steps ([9f45cdf](https://github.com/NamesMT/kontroll/commit/9f45cdf))

### 📖 Documentation

- Add upgrade steps from 1.x ([35e57dc](https://github.com/NamesMT/kontroll/commit/35e57dc))

#### ⚠️ Breaking Changes

- ⚠️  Require a key ([47327b6](https://github.com/NamesMT/kontroll/commit/47327b6))
- ⚠️  Run the last call received during async work ([f93c093](https://github.com/NamesMT/kontroll/commit/f93c093))
- ⚠️  Never run a countdown before its own delay ([f6caea7](https://github.com/NamesMT/kontroll/commit/f6caea7))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))
- Trung Dang ([@NamesMT](https://github.com/NamesMT))

## v1.2.4

[compare changes](https://github.com/NamesMT/kontroll/compare/v1.2.3...v1.2.4)

### 🩹 Fixes

- Stop leading debounce from overlapping async work ([b0f595f](https://github.com/NamesMT/kontroll/commit/b0f595f))
- Report a rejected leading call only once ([07c5d37](https://github.com/NamesMT/kontroll/commit/07c5d37))
- Keep different bound functions on separate default keys ([567788b](https://github.com/NamesMT/kontroll/commit/567788b))
- Cap delays that are too long for a timer instead of firing at once ([952a3f3](https://github.com/NamesMT/kontroll/commit/952a3f3))
- Stop a replaced countdown from overlapping leading work on its key ([0e29dfb](https://github.com/NamesMT/kontroll/commit/0e29dfb))

### 📖 Documentation

- Correct the README sample and state what the default key, async calls and errors do ([18df6a2](https://github.com/NamesMT/kontroll/commit/18df6a2))
- Fix a typo and remove dead pointers ([cc43ea5](https://github.com/NamesMT/kontroll/commit/cc43ea5))

### 🤖 CI

- Check npm provenance metadata and support guarded publish-only retries ([49c33d5](https://github.com/NamesMT/kontroll/commit/49c33d5))
- Update Node actions and limit checkout credentials to read-only fetches ([9c2e0a6](https://github.com/NamesMT/kontroll/commit/9c2e0a6))

### ❤️ Contributors

- Trung Dang ([@NamesMT](https://github.com/NamesMT))

## v1.2.3

[compare changes](https://github.com/NamesMT/kontroll/compare/v1.2.1...v1.2.3)

### 🩹 Fixes

- **release:** Validate canonical versions and order prereleases with semver ([80923ee](https://github.com/NamesMT/kontroll/commit/80923ee))
- **release:** Validate notes before pushing the commit and tag atomically ([4c2a734](https://github.com/NamesMT/kontroll/commit/4c2a734))
- Preserve replacement timers when earlier callbacks finish ([97f5086](https://github.com/NamesMT/kontroll/commit/97f5086))
- Scope cancellation to timer instances and preserve late throttle calls ([98d4f3a](https://github.com/NamesMT/kontroll/commit/98d4f3a))
- Rebuild distribution files when packing local tarballs ([13b1701](https://github.com/NamesMT/kontroll/commit/13b1701))
- Mark GitHub prereleases and publish them to npm next ([18ea806](https://github.com/NamesMT/kontroll/commit/18ea806))

### 📖 Documentation

- Add the working-method, conciseness and user-docs rules ([3fc2c0e](https://github.com/NamesMT/kontroll/commit/3fc2c0e))
- Drop an invented <details> spoiler rule from AGENTS.md ([5fff2f3](https://github.com/NamesMT/kontroll/commit/5fff2f3))
- Add the three-tier docs convention ([3abd0da](https://github.com/NamesMT/kontroll/commit/3abd0da))
- **agent:** Canonical section names and order, and the method inline ([dcd9ee0](https://github.com/NamesMT/kontroll/commit/dcd9ee0))
- **agents:** Bound code-comment length, not just its topic ([db7acf0](https://github.com/NamesMT/kontroll/commit/db7acf0))
- Re-baseline agent docs onto canonical blocks ([50f245e](https://github.com/NamesMT/kontroll/commit/50f245e))

### ✅ Tests

- **release:** Distinguish invalid versions from non-increasing updates ([fa66880](https://github.com/NamesMT/kontroll/commit/fa66880))

### ❤️ Contributors

- Trung Dang ([@NamesMT](https://github.com/NamesMT))
- Codex
- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.2.1

[compare changes](https://github.com/NamesMT/kontroll/compare/v1.2.0...v1.2.1)

### 📖 Documentation

- Add npm metadata and correct repository URL casing ([2f68f51](https://github.com/NamesMT/kontroll/commit/2f68f51))

### 🤖 CI

- **release:** Dispatch releases by hand and add an AGENTS.md ([f2b8dd1](https://github.com/NamesMT/kontroll/commit/f2b8dd1))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.2.0

[compare changes](https://github.com/namesmt/kontroll/compare/v1.1.3...v1.2.0)

### 📦 Build

- ⚠️  Migrate to tsdown with native import maps ([0c1cd25](https://github.com/namesmt/kontroll/commit/0c1cd25))

### 🤖 CI

- Bump codecov-action to v5 ([6be6731](https://github.com/namesmt/kontroll/commit/6be6731))

#### ⚠️ Breaking Changes

- ⚠️  Migrate to tsdown with native import maps ([0c1cd25](https://github.com/namesmt/kontroll/commit/0c1cd25))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.1.3

[compare changes](https://github.com/namesmt/kontroll/compare/v1.1.2...v1.1.3)

### 🩹 Fixes

- Use relative paths (drop deprecated `baseUrl`) ([dd7d7be](https://github.com/namesmt/kontroll/commit/dd7d7be))

### 🏡 Chore

- Migrate to pnpm 12 ([216f28f](https://github.com/namesmt/kontroll/commit/216f28f))

### ✅ Tests

- Stabilize timing-sensitive tests with unique keys and generous margins ([63ca185](https://github.com/namesmt/kontroll/commit/63ca185))

### 🤖 CI

- Use pnpm/action-setup for pnpm 12 ([7c854cd](https://github.com/namesmt/kontroll/commit/7c854cd))
- Fix pnpm/node versions (node 22, drop pnpm 8 pin) ([a5358c3](https://github.com/namesmt/kontroll/commit/a5358c3))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.1.2

[compare changes](https://github.com/namesmt/kontroll/compare/v1.1.1...v1.1.2)

### 🩹 Fixes

- Trailing not readable in some cases ([f6e2224](https://github.com/namesmt/kontroll/commit/f6e2224))

### ❤️ Contributors

- Trung Dang ([@NamesMT](https://github.com/NamesMT))

## v1.1.1

[compare changes](https://github.com/namesmt/kontroll/compare/v1.1.0...v1.1.1)

### 🩹 Fixes

- Should read newest trailing after async callback ([8d88d69](https://github.com/namesmt/kontroll/commit/8d88d69))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.1.0

[compare changes](https://github.com/namesmt/kontroll/compare/v1.0.5...v1.1.0)

### 🚀 Enhancements

- Add `getInstance` ([0c74a52](https://github.com/namesmt/kontroll/commit/0c74a52))

### 🩹 Fixes

- `throttle` promise-aware ([a29749f](https://github.com/namesmt/kontroll/commit/a29749f))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.0.5

[compare changes](https://github.com/namesmt/kontroll/compare/v1.0.4...v1.0.5)

### 💅 Refactors

- Rename internal fn for readability ([f3d0261](https://github.com/namesmt/kontroll/commit/f3d0261))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.0.4

[compare changes](https://github.com/namesmt/kontroll/compare/v1.0.3...v1.0.4)

### 🌊 Types

- Fix jsdoc comments ([7e0876d](https://github.com/namesmt/kontroll/commit/7e0876d))

### 🏡 Chore

- Housekeep ([700b94e](https://github.com/namesmt/kontroll/commit/700b94e))

### ❤️ Contributors

- NamesMT ([@NamesMT](https://github.com/NamesMT))

## v1.0.3

[compare changes](https://github.com/namesmt/kontroll/compare/v1.0.2...v1.0.3)

### 🏡 Chore

- Housekeeping ([dbe03a4](https://github.com/namesmt/kontroll/commit/dbe03a4))

### ❤️ Contributors

- NamesMT ([@NamesMT](http://github.com/NamesMT))

## v1.0.2

[compare changes](https://github.com/namesmt/kontroll/compare/v1.0.1...v1.0.2)

### 🩹 Fixes

- Proper promise aware + tests ([4e8d4a6](https://github.com/namesmt/kontroll/commit/4e8d4a6))

### 💅 Refactors

- Codebase minor refactor ([b61a134](https://github.com/namesmt/kontroll/commit/b61a134))

### 📖 Documentation

- README ([0274174](https://github.com/namesmt/kontroll/commit/0274174))

### 🏡 Chore

- **eslint:** Remove `unocss` plugin ([6244a5e](https://github.com/namesmt/kontroll/commit/6244a5e))
- Remove old `.devcontainer` ([5d76074](https://github.com/namesmt/kontroll/commit/5d76074))
- Update deps ([7cfda43](https://github.com/namesmt/kontroll/commit/7cfda43))

### ❤️ Contributors

- NamesMT ([@NamesMT](http://github.com/NamesMT))
- Trung Dang ([@NamesMT](http://github.com/NamesMT))

## v1.0.1

[compare changes](https://github.com/namesmt/kontroll/compare/v1.0.0...v1.0.1)

### 🏡 Chore

- Update deps ([0accb7b](https://github.com/namesmt/kontroll/commit/0accb7b))

### ❤️ Contributors

- NamesMT ([@NamesMT](http://github.com/NamesMT))

## v1.0.0

[compare changes](https://github.com/namesmt/kontroll/compare/v0.1.4...v1.0.0)

### 🏡 Chore

- **package.json:** Add keywords ([6068e00](https://github.com/namesmt/kontroll/commit/6068e00))
- **lint-staged:** Changed to `eslint` without `--fix` ([9017c9c](https://github.com/namesmt/kontroll/commit/9017c9c))
- Update deps ([7604ec2](https://github.com/namesmt/kontroll/commit/7604ec2))
- Update deps ([a230ca5](https://github.com/namesmt/kontroll/commit/a230ca5))

### ❤️ Contributors

- NamesMT ([@NamesMT](http://github.com/NamesMT))

## v0.1.4

[compare changes](https://github.com/namesmt/kontroll/compare/v0.1.3...v0.1.4)

### 📖 Documentation

- **README:** JsDocs badge + minor edits ([87a5933](https://github.com/namesmt/kontroll/commit/87a5933))

### ❤️ Contributors

- NamesMT ([@NamesMT](http://github.com/NamesMT))

## v0.1.3

[compare changes](https://github.com/namesmt/kontroll/compare/v0.1.2...v0.1.3)

### 📖 Documentation

- **README:** Link typo ([de4125a](https://github.com/namesmt/kontroll/commit/de4125a))
- **README:** Should not link fixed version number ([7c70eba](https://github.com/namesmt/kontroll/commit/7c70eba))

### 📦 Build

- Temporarily output .d.ts for jsDocs ([f183f7d](https://github.com/namesmt/kontroll/commit/f183f7d))

### ❤️ Contributors

- Trung Dang <trung.dangquoc@gameloft.com>

## v0.1.2

[compare changes](https://github.com/namesmt/kontroll/compare/v0.1.1...v0.1.2)

### 🏡 Chore

- Remove redundant packages ([9ebca05](https://github.com/namesmt/kontroll/commit/9ebca05))

### ❤️ Contributors

- Trung Dang <trung.dangquoc@gameloft.com>

## v0.1.1

[compare changes](https://github.com/namesmt/kontroll/compare/v0.1.0...v0.1.1)

### 📖 Documentation

- **README:** Badges! ([ee2f29e](https://github.com/namesmt/kontroll/commit/ee2f29e))
- **README:** More badge! ([3d1c6d2](https://github.com/namesmt/kontroll/commit/3d1c6d2))

### 🏡 Chore

- Package description ([4276494](https://github.com/namesmt/kontroll/commit/4276494))

### 🤖 CI

- Set up test.yml ([9057d5c](https://github.com/namesmt/kontroll/commit/9057d5c))

### ❤️ Contributors

- Trung Dang <trung.dangquoc@gameloft.com>

## v0.1.0


### 🏡 Chore

- Init ([3e5a29f](https://github.com/namesmt/kontroll/commit/3e5a29f))

### ❤️ Contributors

- Trung Dang <trung.dangquoc@gameloft.com>

