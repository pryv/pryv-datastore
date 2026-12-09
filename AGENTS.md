# AGENTS.md

Welcome, agent. Fast orientation for this repo. Read this first, `README.md` and `DOCUMENTATION.md` for depth.

## What this repo is

`@pryv/datastore` is the **data store interface of Pryv.io**: what a plugin implements so that an external source (a filesystem, a REST service, another database) appears as streams and events inside Pryv accounts. It ships prototype objects, helpers and error factories, no storage engine. It is on npm as `@pryv/datastore`; [open-pryv.io](https://github.com/pryv/open-pryv.io) depends on it from git.

Two audiences: you are **writing a store** (most likely), or you are **changing the interface**. Don't confuse it with the storage engines of open-pryv.io (`storages/engines/`: PostgreSQL, SQLite, ...): those hold everything a core stores; a data store plugs one more source of streams and events next to them.

## Quick repo map

```
src/
  index.js          createDataStore / createUserStreams / createUserEvents, defaults, errors
  DataStore.js      init, deleteUser, getUserStorageInfos, supports
  UserStreams.js    per-user streams methods
  UserEvents.js     per-user events methods (attachments included)
  defaults.js       tracking-property constants and the applyOn* helpers
  errors.js, ErrorIds.js, PryvDataStoreError.js
  *.d.ts            generated TypeScript definitions (committed)
test/acceptance/    mocha tests of the prototypes
examples/           dummy/, filesystem/, rest/: in development, see the caveats below
docs/               "Pryv.io data store REST API": the REST contract of examples/rest
DOCUMENTATION.md    generated from the JSDoc in src/, never edit by hand
old-data-structures.md   the event and stream shapes a store handles
```

## Commands

Prerequisites: Node.js 20.19+ or 22.12+, [just](https://github.com/casey/just#installation).

```bash
just install                                  # rm -rf node_modules, npm install
./node_modules/.bin/mocha 'test/**/*.test.js' # tests (no just recipe for them)
just lint                                     # eslint (semistandard)
just types-check                              # tsc over the JSDoc types
just doc                                      # regenerate DOCUMENTATION.md
just types-emit                               # regenerate src/*.d.ts
```

After a change to JSDoc or to a method in `src/`, run `just doc` and `just types-emit` and commit the result with it.

## The interface in one minute

```js
const ds = require('@pryv/datastore');

module.exports = ds.createDataStore({
  async init (params) {              // { id, name, settings, storeKeyValueData, logger }
    this.settings = params.settings;
    this.streams = ds.createUserStreams({ /* getOne, get, ... */ });
    this.events = ds.createUserEvents({ /* getOne, get, getStreamed, ... */ });
    return this;
  },
  async deleteUser (userId) { /* the account is being erased */ },
  async getUserStorageInfos (userId) { return {}; },
  supports () { return {}; }
});
```

- **`init`, `deleteUser` and `getUserStorageInfos` throw "Not implemented" by default: implement all three.** An account erasure calls `deleteUser` on every store, and the storage-used computation calls `getUserStorageInfos` on every store: one throwing store makes the call fail. Return `{}` when you have nothing to report. Sizes are in **bytes** although the fields are called `sizeKb`.
- **Streams and events methods you leave out throw `unsupported-operation`.** Implement only what the source offers: for a read-only store, `streams.getOne`, `streams.get`, `events.getOne`, `events.get`, `events.getStreamed`.
- **Ids are yours, without prefix.** For a store registered as `ext`, the core exposes its stream `a` as `:ext:a` and its root as `:ext:`, and strips the prefix before calling you. Unique within the store is enough.
- **Stores see `endTime`, not `duration`** on events (the core converts), and `time` as Unix seconds. Shapes: `old-data-structures.md`.
- **Tracking properties** (`created`, `createdBy`, `modified`, `modifiedBy`) are required in API answers; `ds.defaults.applyOnEvents` / `applyOnStreams` fill the missing ones with the "unknown" values. They mutate: don't hand them cached objects.
- **`storeKeyValueData`** (`getAll`, `get`, `set`) is a small per-user key-value storage kept by the core, for mapping or sync state.

### `supports()`: optional capabilities (1.1.0)

```js
supports () {
  return { contentQueries: { fields: ['content'], operators: ['eq', 'in'] } };
}
```

Declares what the store does beyond the base contract; today, which `events.get` `content` / `clientData` conditions it evaluates. The core **refuses** a condition the store does not declare (`invalid-operation`), so that a query never returns silently unfiltered results: declare only what you filter. The object is published to clients in the `clientData` of the store's root stream (`pryv-datastore:supports`): JSON only, no secrets. It is read once, when the core builds its data access layer.

## How open-pryv.io loads and calls a store

Code: `components/mall/` in open-pryv.io (`src/index.ts` registration, `src/MallUserStreams.ts` and `src/MallUserEvents.ts` calls).

- **Registration** is configuration, the same on every core: `custom.dataStores: [{ id, name, path, settings }]`. `path` is an absolute path to your module, loaded with `require()` (a `default` export is accepted) in each process that reads data: an exception there, or in `init`, fails the core's initialisation.
- **Don't change `id` afterwards**: it is part of every stream and event id clients keep. Don't use an id the core gives a meaning to: `local`, `account` and `_audit` are built-in stores (such an entry is ignored with a boot warning, unless `override: true`, which replaces the built-in store); `system`, `_system`, `_cmc`, `_shared-secrets`, `_delegation` and `_emails` are routed to built-in stores and would never reach yours.
- **`*` permissions include your store** (not for an `override: true` entry): apps already authorised on `*` see it as soon as it is registered.
- **Not backed up.** `bin/backup.js` backs up the core's own storage only. `exportAll` / `importAll` / `clearAll` are in the contract, and the core does not call them on a custom store today.
- **Event types** are validated by the core before your store is called, against the [data-types](https://github.com/pryv/data-types) catalogue.

**Where the core passes more than the JSDoc says** (checked against open-pryv.io `master`; the calls are authoritative):

| Method | What arrives |
|---|---|
| `streams.get(userId, query)` | `{ includeTrashed, childrenDepth, excludedIds }`, no `parentId`: it asks for the root. `excludedIds` is empty unless your streams object sets `hasFeatureGetParamsExcludedIds: true`; otherwise the core does the exclusion |
| `events.create` / `update` / `deleteAttachment` | a transaction argument follows (null or undefined without one); `update` also gets an options object |
| `events.updateWithMerge` | optional, undocumented: an atomic read-merge-write. Without it the core reads then updates |

## Pitfalls

- **Error ids and the copy of this package your store resolves.** The core replaces the factories of `errors` with its own when it loads. A store that resolves another copy (its own `node_modules`) throws this package's errors instead; they carry the mark `Symbol.for('@pryv/datastore:error')` (`PryvDataStoreError.brand`), by which Pryv.io keeps their id (`unknown-resource`, ...). A core older than that recognition answers them `unexpected-error`: there, make the store resolve the core's `@pryv/datastore`, and check the error your client receives.
- **Never throw for "not found" in `getOne`**: return `null`.
- **`getStreamed` must return a readable stream of events** (`Readable.from(events)` is enough for small sets).
- **`get` and `getStreamed` return events sorted by `time`** (a number) in the requested direction (descending by default, ascending with `options.sortAscending`), `skip` and `limit` applied to that sequence: the core merges the stores of one `events.get` call by time. `getStreamed` is optional when `get` exists (Open-Pryv.io 2.0.0-rc.104 and later: the core streams the result of `get`, sorted by `time`); earlier cores read `events.get` calls through `getStreamed` only.
- **Methods run concurrently, in several processes.** Keep no per-user state in memory that another process must see.
- **The examples are illustrations, not a base to ship.** `filesystem` and `rest` are marked in development. For a store kept working by tests, read `components/mall/test-helpers/dummyDataStore.ts` in open-pryv.io, or the built-in `storages/datastores/account/` and `components/audit/src/datastore/`.

## Testing a store

This repo has no harness that runs against your store: `test/acceptance/` covers the prototypes only. Unit-test your `streams` and `events` objects directly (they are plain objects once `init` ran with a stub `params`), then register the store on a local open-pryv.io (see its [AGENTS.md](https://github.com/pryv/open-pryv.io/blob/master/AGENTS.md), "Running locally") and check through the API: `streams.get` shows `:<id>:`, `events.get` with `streams: [":<id>:<streamId>"]` returns your events, and deleting a test user reaches `deleteUser`.

## Changing the interface

- **Additive only**: a store written for 1.0.0 must keep working. A new optional behaviour is a `supports()` entry or a method with a safe default.
- The prototype methods are non-configurable on purpose (tested); don't remove that.
- Add a `CHANGELOG.md` entry under "Unreleased". The core needs its own change, and picks this repo up through its lockfile.

## Where to file issues / PRs

- [`pryv/open-pryv.io` GitHub Issues](https://github.com/pryv/open-pryv.io/issues): single tracker for the Pryv ecosystem; maintainers route internally.
- PRs against `master`.
- Vulnerabilities: the [open-pryv.io security policy](https://github.com/pryv/open-pryv.io/blob/master/SECURITY.md), not a public issue.

## Where to read next

- `README.md` (quick start, installation on cores), `DOCUMENTATION.md` (every method and type), `CHANGELOG.md`.
- [API reference](https://pryv.github.io/reference/) and [concepts](https://pryv.github.io/concepts/): the streams and events your store must produce.
- [llms.txt](https://pryv.github.io/llms.txt): agent index of the developer documentation.
