# strapi-global

An open-source [Strapi v5](https://strapi.io) (TypeScript) content model for a
government-style citizen services portal: editorial content (articles,
guides), a service catalog with eligibility rules and a dynamic application
flow, and an Adaptive-Cards-style form engine — plus the plumbing a real
deployment needs (idempotent seeds, role-based permissions, i18n, S3-compatible
uploads, Prometheus metrics).

## Content model

| Type | Kind | Notes |
|------|------|-------|
| `article` | Collection | News, with an author relation, categories, tags, i18n, draft/publish |
| `guide` | Collection | How-to guides with FAQ/CTA/transcript/recommendation components, i18n |
| `service` | Collection | Catalog entries: eligibility, application process, Adaptive Cards |
| `adaptive-card` | Collection | Dynamic form/UI cards, ~17 block component types |
| `category` | Collection | Shared taxonomy across article/guide/service |
| `tag` | Collection | Search tags with per-locale synonyms, capped at 15 per item |
| `news-author` | Collection | Article byline; public list endpoint is blocked |
| `provider` | Collection | Organizations that offer services |
| `business-event` | Collection | Life/business milestones grouping relevant services |
| `role` | Collection | Fixed catalog of eligibility roles for `service.roles` |
| `about`, `header`, `footer`, `home`, `global-content-setting`, `terms`, `contact-page`, `sign-in-modal`, `ai-chat`, `my-data` | Single | Page builders / site-wide settings |

Every relational collection type uses a shallow/deep **populate middleware pair** instead of client-supplied
`populate` params — see the pattern in [`CLAUDE.md`](CLAUDE.md).

## Getting started

```bash
npm install
cp .env.example .env   # fill in real secrets before running anything but local dev
npm run develop
```

By default the project runs on SQLite with no external services. For
Postgres + S3-compatible uploads locally:

```bash
docker network create strapi-global-network
docker compose up -d        # Postgres + MinIO
npm run develop
```

Visit `http://localhost:1337/admin` to create the first admin user.

## Seeds

On every startup, a chain of idempotent seed functions (`database/seeds/`,
wired from `src/index.ts`) ensures the database is in the expected state:
locales, categories, the page-builder single types, a handful of example
business events/providers, and the public/author/editor/viewer permission
sets. They're safe to re-run — each one checks what already exists before
writing.

| Env var | Effect |
|---|---|
| `SEED_DISABLED=true` | Skip all seeds on startup |
| `SEED_PERMISSIONS_DISABLED=true` | Skip only the admin-role permission seeds |

Seed content here is intentionally generic placeholder content — swap it for
your own in `database/seeds/*.ts` before going live. See
[`.claude/guides/seeds.md`](.claude/guides/seeds.md) for how to add a new one.

### Locales are ops config, not code

Which locales exist (`SUPPORTED_LOCALES`, comma-separated) and which one is
default (`DEFAULT_LOCALE`) are read from the environment at runtime
(`database/seeds/_locales.ts`), not hardcoded. Locally that's `.env`; in
Kubernetes it's the `ConfigMap` rendered by
`deploy-templates/templates/configmap-locales.yaml` from the chart's
`locales.supported` / `locales.default` values — so changing the locale set
is a `helm upgrade`, not a code change or image rebuild. Translated seed
*content* for a given locale still lives in code (see `database/seeds/header.ts`
for the pattern); the ConfigMap controls which locales the system is
configured to serve, not what their copy says.

## Roles

Three admin roles get their content-type permissions seeded automatically:
**Author** (drafts own content, no publish/delete), **Editor** (full content
management + publish), **Viewer** (read-only). `Editor` and `Author` map to
Strapi's built-in roles; create a role named "Viewer" first if you want that
one populated too.

## Uploads, metrics, and deployment

- **Uploads** use `@strapi/provider-upload-aws-s3`, pointed at any
  S3-compatible endpoint via `S3_*` env vars (works with MinIO locally, or a
  real S3/GCS/R2 bucket in production).
- **Metrics** (`strapi-prometheus`) are served on a separate port
  (`METRIC_PORT`, default 9000), with dynamic path segments normalized out of
  metric labels to avoid cardinality blowup.
- **`BASE_PATH_PREFIX`** lets Strapi sit behind a reverse proxy that rewrites
  a sub-path (e.g. `/cms`) down to `/` — see `src/middlewares/strip-cms-prefix.ts`
  and the example nginx configs (`default.conf`, `default-local.conf`).
- `Dockerfile` is a two-stage build (compile admin panel, then a lean
  production image); `docker-compose.yml` only provisions local dependencies
  — Strapi itself runs via `npm run develop`/`start`.
- `deploy-templates/` is a Helm chart for Kubernetes: Deployment + dbchecker
  init container, dual Service (app + media), a triple Ingress (internal
  admin path, public path), the locales ConfigMap above, `ExternalSecret`s
  for core secrets (Vault via External Secrets Operator by default), and
  optional ServiceMonitor/Certificate resources. See
  [`deploy-templates/README.md`](deploy-templates/README.md).

## License

Apache License 2.0 — see [`LICENSE`](LICENSE).
