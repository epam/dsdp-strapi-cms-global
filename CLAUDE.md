# CLAUDE.md

Guidance for Claude Code when working in this repository.

Coding rules and how-tos live in `.claude/guides/` (`coding-guidelines.md`, `seeds.md`) — read them before changing schemas, middlewares, migrations or seeds.

## Commands

```bash
npm run dev        # Development server with hot-reload (strapi develop)
npm run build      # Build the admin panel (strapi build)
npm run start       # Production start, no auto-reload (strapi start)
npm run console     # REPL with full Strapi context
```

There is no test suite yet.

### Local dependency stack

```bash
docker network create strapi-global-network
docker compose up -d          # Postgres + MinIO
```

Strapi itself runs directly (`npm run develop`), not inside compose — the
compose file only provisions the database and object storage.

## Architecture overview

Strapi v5 (TypeScript) content model for a government-style citizen services
portal: editorial content, a service catalog with eligibility/application
flow, and an Adaptive-Cards-style dynamic form engine. See the content-model
table in `README.md` for the full list of content types.

### The populate middleware pattern

Every relational collection type gets a shallow (`find`) and deep
(`findOne`) populate middleware pair, wired on the router:

```ts
export default factories.createCoreRouter('api::<type>.<type>', {
  config: {
    find:    { middlewares: ['api::<type>.<type>s-populate'] },
    findOne: { middlewares: ['api::<type>.<type>-populate'] },
  },
});
```

This keeps API response shapes consistent regardless of what the caller asks
for, instead of trusting client-supplied `populate` query params.

### Document-service middlewares

Cross-cutting write-time rules are implemented as document-service
middlewares (`strapi.documents.use(...)`, registered in `src/index.ts`
`register()`), built on the small `onDocumentWrite` helper in
`src/utils/document-write.ts`:

- `src/middlewares/tag-validation.ts` — trims tag/synonym values, enforces
  case-insensitive per-locale name uniqueness.
- `src/middlewares/content-tags-limit.ts` — caps the `tags` relation at 15
  items per article/guide/service, handling every relation-write shape
  (`set`/`connect`/`disconnect`/bare array).
- `src/api/service-catalog/middlewares/service-catalog-unique-tab-types.ts`
  — rejects duplicate `tabs[].type` values on the `service-catalog` single
  type.
- `src/api/service-catalog/middlewares/catalog-entry-limits.ts` — caps the
  number of live business events (10), categories (20) and providers (10)
  the service catalog tabs are designed for; locale copies and drafts do not
  count.

### Seeds

`database/seeds/*.ts`, chained from `src/index.ts` `bootstrap()`, idempotently
seed locales, taxonomy, page-builder single types, example catalog content,
and admin-role permissions. How they work and how to add one:
`.claude/guides/seeds.md`. The locale set is ops config, not code
(`database/seeds/_locales.ts`, see "Locales are ops config" in `README.md`).
Seed *content* is placeholder/example data.

### Users & Permissions

Three admin roles get permissions seeded automatically: Author (draft-only,
update scoped to `admin::is-creator`), Editor (full content management incl.
publish), Viewer (read-only — create an admin role named "Viewer" first).
The engine behind this (`database/seeds/_admin_permission_engine.ts`) diffs a
declared permission set against what's actually granted and
grants/updates/revokes to converge, so changing the declared set and
re-running also removes what's no longer wanted.

### Integrations

- **Uploads**: `@strapi/provider-upload-aws-s3` against any S3-compatible
  endpoint (`S3_*` env vars) — MinIO locally, a real bucket in production.
- **Metrics**: `strapi-prometheus` on a separate port (`METRIC_PORT`), with
  dynamic path segments (uuids, numeric ids) stripped from metric labels.
- **Reverse proxy base path**: `BASE_PATH_PREFIX` env var +
  `src/middlewares/strip-cms-prefix.ts`, for serving Strapi under a sub-path.

### Deployment

Two-stage `Dockerfile` (compile admin panel, then a lean runtime image,
non-root `node` user, ports 1337/9000 exposed). `docker-compose.yml`
provisions local dependencies only. `deploy-templates/` is the Kubernetes
Helm chart (Deployment, dual Service, triple Ingress, locales ConfigMap,
ExternalSecrets, optional ServiceMonitor/Certificate) — see
`deploy-templates/README.md`.
