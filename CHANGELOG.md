# Changelog

## Unreleased

- Docs: `events.get` and `events.getStreamed` return the events sorted by `time` (a number) in the requested
  direction (descending by default, ascending with `options.sortAscending`), `options.skip` and `options.limit`
  applied to that sequence: Pryv.io merges the events of several stores read in one call by time. Their `options`
  are typed `{ skip, limit, sortAscending }` (was `{ skip, limit, sort }`, a name the core never passed).
- Docs: `events.getStreamed` is optional when `events.get` is implemented, from Open-Pryv.io 2.0.0-rc.104: the core
  streams the result of `get`, sorted by `time`. Earlier cores read `events.get` calls through `getStreamed` only.
- Dev tooling only: root `overrides` pin `glob` to `^14.0.6` (per parent: `mocha`, `globby` under
  `source-licenser`, `rimraf` under `eslint`, `file-set` under `jsdoc-to-markdown`) and `minimatch` 7.x to 11.0.9
  to `^11.0.10`, closing the 14 moderate dev-only advisories on `glob` and `minimatch`. `npm audit`: 0. The lockfile
  also moves `fast-glob` to 3.3.3, which `just doc` needs (it calls `globSync`). Nothing shipped changes.
- Dev tooling only: `just license` no longer adds `"private": true` to `package.json` (the licenser config forced
  it, which would block `npm publish`). License headers, the LICENSE files and DOCUMENTATION.md now read 2021–2026;
  the `dummy` example gets its LICENSE file, its `author` and `homepage`, and `examples/rest/server-dummy.js` its
  missing header. Nothing in the API changes.

## 1.2.0

All changes are additive: a store written against 1.0.0 or 1.1.0 keeps working.

- Errors: a `PryvDataStoreError` now has its `message` (it was always empty) and a stack, and carries the mark
  `Symbol.for('@pryv/datastore:error')` (also `PryvDataStoreError.brand`), the same in every copy of the package.
  Pryv.io recognises a store's errors by it when the store resolves its own copy of `@pryv/datastore`, and keeps
  their id (`unknown-resource`, ...) instead of answering `unexpected-error`.
- Docs: `streams.getDeletions(userId, query)` receives `{ deletedSince }` and returns an array;
  `events.delete(userId, originalEvent, transaction)` receives the stored event, not its id, and its result is not
  used. This is what Pryv.io has been passing; the names and types now say so.
- Examples: the `dummy`, `filesystem` and `rest` stores implement `getUserStorageInfos` (they defined the former
  `getUserStorageSize`, so the storage-used computation of a core running one of them failed); the `rest` example's
  route is `GET /{userId}/storageInfos` (was `/storageSize`). `filesystem` reads its settings from `init` (it read
  `this.settings`, never set) and reports the number and size of the user's files. The `dummy` files carry the
  repository's BSD-3-Clause header.

- Docs: `UserStorageInfos` sizes (`totalSizeKb`, `streams.sizeKb`, `events.sizeKb`, `files.sizeKb`) are
  documented as BYTES, which is what Pryv.io stores report and expect. The field names are unchanged
  (no code or contract change).

## 1.1.0

All changes are additive: a store written against 1.0.0 keeps working.

- `DataStore.supports()`: optional per-feature capability declaration (type `StoreSupports`),
  e.g. which `events.get` content / clientData query conditions the store implements. Stores
  that do not override it support no optional feature.
- `DataStore.getUserStorageInfos(userId)`: report the storage used by a user (type
  `UserStorageInfos`: `totalSizeKb`, `streams`, `events`, `files`).
- Backup / restore methods on `UserStreams` and `UserEvents`: `exportAll(userId)`,
  `importAll(userId, items)`, `clearAll(userId)`. The defaults throw `unsupported-operation`.
- Streams query: the documented parameter name is `excludedIds` (was misspelled `excludeIds`).
- TypeScript definitions (`src/*.d.ts`) regenerated so they include all of the above.
- `examples/rest`: dummy REST server for testing, streamed `events.get` mock.
- The published package now contains only `src`, `test`, `examples`, `docs` and the
  documentation files.

## 1.0.0

First public release.
