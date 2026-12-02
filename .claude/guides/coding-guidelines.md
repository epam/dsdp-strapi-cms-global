# Coding Guidelines

## Migrations vs. seeds

Strapi v5 applies `database/migrations/` files first, then runs its own
schema sync (comparing content-type schemas to the live database and
applying DDL) on every startup. A migration can therefore never assume a
table/column introduced by the *same* deploy's schema change already
exists — guard every table/column access with `knex.schema.hasTable` /
`hasColumn` and skip gracefully if it's missing.

Use a migration for a one-off structural data move tied to a schema change:
relation-cardinality changes, link-table consolidation, column renames, data
corrections on an existing column. Name files `YYYYMMDDHHMMSS_description.ts`
with `up`/`down` exports.

If the operation instead depends on a *new* table/relation/content-type that
the same change introduces — i.e. it only makes sense once schema sync has
already run — it belongs in a bootstrap seed under `database/seeds/`
instead (see `.claude/guides/seeds.md`). Migrations run before schema sync;
seeds run after.

## Populate middlewares

Don't rely on client-supplied `populate` query params for a content type
with relations. Add a shallow/deep middleware pair instead (see
`CLAUDE.md` → "The populate middleware pattern") so every caller gets the
same response shape.

## Document-service middlewares

Prefer schema options (`required`, `min`/`max`, `maxLength`, `unique`, `enum`, ...) over a middleware. A new
middleware needs explicit user approval (per middleware); if an acceptance criterion can't be met with the schema,
ask, and let the criterion drift rather than add one.

An approved cross-cutting write-time rule belongs in a document-service middleware (`strapi.documents.use`), not
scattered across controllers. Build on `onDocumentWrite` (`src/utils/document-write.ts`) to scope a handler to
specific UIDs and create/update writes only.
