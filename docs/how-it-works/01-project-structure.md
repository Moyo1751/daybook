# 01. Project structure and the foundations

_Added in Session 1. Explains what each part of the repository is for and how the pieces connect._

## The shape of the repository

Daybook is a **pnpm monorepo**: one Git repository holding two apps that are installed and tested together.

```text
daybook/
├── apps/
│   ├── api/          NestJS REST API (TypeScript, strict mode)
│   └── web/          Next.js front end (App Router)
├── docker/postgres/init/
│                     SQL run once when the database container is first created
├── docs/
│   ├── how-it-works/ plain-English notes like this one
│   ├── decisions/    short notes on why we chose what we chose
│   └── ai-review-log.md
├── .github/workflows/ci.yml
├── docker-compose.yml
├── package.json      root scripts that run across both apps
└── pnpm-workspace.yaml
```

`pnpm-workspace.yaml` tells pnpm that every folder in `apps/` is a package. Running `pnpm install` once at the root installs dependencies for both apps, and `pnpm -r <script>` runs a script in every package (`-r` means recursive). `pnpm --filter @daybook/api <script>` runs a script in one package only.

The repo pins its tools so every machine (yours and the CI runner) uses the same versions:

- `.nvmrc` pins Node (24.22.0). CI reads it too.
- `"packageManager": "pnpm@12.14.0"` in the root `package.json` pins pnpm.
- `pnpm-lock.yaml` pins the exact version of every dependency. Never edit it by hand; pnpm updates it.

## The database

`docker-compose.yml` runs PostgreSQL 17 in a container.

- It listens on **port 5433** on your machine (inside the container it is the usual 5432). Using 5433 avoids a clash with any other project's Postgres on the default port.
- Data lives in a named Docker volume (`daybook-pgdata`), so it survives restarts. `docker compose down -v` deletes it.
- On the very first start, the script in `docker/postgres/init/` creates a second database, `daybook_test`. Integration tests use that one, so they can reset it freely without touching development data.

## Configuration and secrets

The API reads its settings from environment variables. Locally they come from `apps/api/.env`, which Git ignores. `apps/api/.env.example` is the committed template with safe local values; copy it to `.env` to get started.

At start-up, `src/config/env.validation.ts` checks every variable. If `DATABASE_URL` is missing, the app refuses to start and says exactly what is wrong, rather than crashing later on the first database call.

## How the API starts

1. `src/main.ts` creates the Nest application from `AppModule`.
2. `src/configure-app.ts` applies app-wide settings. The important one is the global **ValidationPipe**: when a route takes a DTO (a class describing the request body), the pipe turns the JSON into that class, strips any properties the DTO does not declare, and rejects the request with 400 if unknown properties were sent. Nothing uses a DTO yet; the first ones arrive with auth in Session 2.
3. `AppModule` (`src/app.module.ts`) imports three modules:
   - `ConfigModule`: loads and validates the environment.
   - `DatabaseModule`: opens the TypeORM connection to PostgreSQL.
   - `HealthModule`: the one route so far.

## How one request flows: `GET /health`

```text
HTTP request  ->  Nest router  ->  HealthController.check()
                                     -> DataSource.query('SELECT 1') -> PostgreSQL
              <-  200 { "status": "ok", "database": "up" }
              <-  503 if the query fails (and the error is logged)
```

There is no guard or DTO on this route, so the request goes straight to the controller. Later routes will add steps: a **guard** checks the access token, the **ValidationPipe** checks the body against a DTO, the **controller** passes the request to a **service**, and the service does the work, often inside a **database transaction**.

## Migrations

The database schema is only ever changed by **migrations**: small TypeScript files in `apps/api/src/database/migrations/`, each with an `up` (apply) and a `down` (undo). TypeORM's `synchronize` option, which would alter tables automatically to match entity classes, is switched off on purpose. Every schema change is a file you can read, review and roll back.

- `pnpm --filter @daybook/api migration:create src/database/migrations/CreateUsers` creates an empty migration to fill in by hand.
- `pnpm --filter @daybook/api migration:run` applies any migrations not yet run.
- `pnpm --filter @daybook/api migration:revert` undoes the most recent one.
- `pnpm --filter @daybook/api migration:show` lists them, with `[X]` next to those applied.

TypeORM records applied migrations in a table called `typeorm_migrations`. The app and the CLI share one set of options (`src/database/typeorm-options.ts`), so they always point at the same migrations.

There are no migrations yet. The first one, the users table, comes with auth.

## Tests

- **Unit tests** sit next to the code as `*.spec.ts` and run with `pnpm test`. They use fakes instead of a database, so they are fast. Example: `health.controller.spec.ts` fakes the database to check both the healthy and the failing case.
- **Integration (e2e) tests** live in `apps/api/test/` as `*.e2e-spec.ts` and run with `pnpm test:e2e`. They start the real Nest app against the real `daybook_test` database and send HTTP requests with supertest. Before the suite runs, `test/global-setup.ts` applies every migration to the test database, so tests always see the current schema.

## Continuous integration

`.github/workflows/ci.yml` runs on every push to `main` and on every pull request. GitHub starts a fresh Linux machine with its own PostgreSQL 17, then runs, in order: install, formatting check, lint, type-check, unit tests, e2e tests and the Next.js build. If any step fails, the commit gets a red cross on GitHub.
