# Daybook

A booking and scheduling app for small service businesses such as barbers, tutors and physiotherapists. Owners set their services and opening hours; customers book an open slot.

> **Personal project, work in progress.** Built to practise full stack development and, in particular, to understand the core logic well enough to spot when AI-generated code gets it wrong. An AI assistant generates the scaffolding; the core logic and its tests are written by hand. See [`docs/ai-review-log.md`](docs/ai-review-log.md).

## Stack

- pnpm monorepo
- NestJS REST API (TypeScript, strict mode)
- PostgreSQL 17 in Docker, with migrations (TypeORM)
- Next.js front end (App Router, TypeScript)
- Jest and supertest, with integration tests against a real PostgreSQL
- GitHub Actions for formatting, lint, type-checks, tests and build

## Getting started

You need Node 24 (see `.nvmrc`), pnpm 12 and Docker Desktop.

```bash
pnpm install                              # install both apps
cp apps/api/.env.example apps/api/.env    # local settings (Windows: copy)
pnpm db:up                                # start PostgreSQL on port 5433
pnpm dev:api                              # API on http://localhost:3001
pnpm dev:web                              # web on http://localhost:3000
```

Check the API can reach the database: `http://localhost:3001/health` should return `{"status":"ok","database":"up"}`.

## Useful scripts

| Command                                    | What it does                                                               |
| ------------------------------------------ | -------------------------------------------------------------------------- |
| `pnpm test`                                | Unit tests                                                                 |
| `pnpm test:e2e`                            | Integration tests against the `daybook_test` database (needs `pnpm db:up`) |
| `pnpm lint` / `pnpm typecheck`             | ESLint and TypeScript checks for both apps                                 |
| `pnpm format`                              | Format everything with Prettier                                            |
| `pnpm --filter @daybook/api migration:run` | Apply database migrations                                                  |
| `pnpm db:down`                             | Stop PostgreSQL (data is kept)                                             |

## How it works

Plain-English notes live in [`docs/how-it-works/`](docs/how-it-works/), starting with [the project structure](docs/how-it-works/01-project-structure.md).

## Roadmap

- [x] **Foundations**: monorepo, PostgreSQL in Docker, API and web skeletons, migration tooling, tests and CI
- [ ] **Accounts**: sign-up and sign-in for business owners and customers, short-lived access tokens with rotating refresh tokens, passwords hashed with argon2
- [ ] **Services and availability**: owners set services (duration and price, stored as whole pence) and weekly opening hours with one-off exceptions; open slots are calculated from these
- [ ] **Booking**: customers book an open slot; double booking is prevented by the database itself, and creating a booking is safe to retry
- [ ] **Changes**: cancel and reschedule, with a rule such as no cancellations within 24 hours of the start
- [ ] **Bookings list**: filters and cursor-based pagination
- [ ] **Web app**: a customer booking flow and an owner's day view
- [ ] **Data import and insights**: a Python importer that takes a business's old bookings spreadsheet, cleans and validates it, loads it into PostgreSQL and reports what was kept, fixed or rejected; SQL-based insights (bookings per week, revenue by service, no-show rate, busiest times) shown on an owner dashboard
- [ ] **Later, optional**: demo data and a cloud deployment

Out of scope: real payments, emails and text messages (stubbed), a mobile app and admin tools.

## Status

Session 1 (foundations) done: monorepo, PostgreSQL in Docker, API and web skeletons, migration tooling, tests and CI. Next: authentication.
