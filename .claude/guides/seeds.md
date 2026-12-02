# Seed System

`database/seeds/*.ts` are plain async functions `(strapi: Core.Strapi) => Promise<void>`,
chained together in `src/index.ts` `bootstrap()` via `wrapSeed`.

## Adding a new seed

1. Write a function in `database/seeds/your_seed.ts` that checks what
   already exists before writing anything (idempotent).
2. For a localized collection-type entry, use `seedI18nCollection` from
   `_helpers.ts`; for a localized single type, use `seedI18nSingleType`.
   Both iterate over the locales listed in `_locales.ts`.
3. Import it in `src/index.ts` and add `wrapSeed(yourSeed, 'your-seed-label', { runOnce: true })`
   to `coreSeeds` (or `permissionSeeds` for an admin-role permission seed).
   Use `runOnce: true` for a one-time fixture that shouldn't fight a later
   hand edit; omit it for a seed that's meant to re-converge every restart
   (like the permission seeds).

`wrapSeed` isolates failures — a seed throwing logs the error and the rest
of the chain still runs — and, for `runOnce` seeds, records completion in
the core store (`strapi_core_store_settings`, key `completed_<label>`) so it
is skipped on future restarts.

## Uploading an asset from a seed

Drop the file under `database/seeds/assets/`, then call `uploadAsset(strapi, filename, mimeType)`
from `_helpers.ts`. It returns `null` (and logs a warning) if the file isn't
on disk — handle that case rather than assuming the upload succeeded. This
repo ships with no real assets committed; add your own.

## Admin-role permissions

Use `seedRolePermissions` from `_admin_permission_engine.ts`: declare the
desired content-type and plugin permissions for a role, and it diffs that
against what's actually granted, granting/updating/revoking to converge —
so re-running after you change the declared set also removes what's no
longer wanted.
