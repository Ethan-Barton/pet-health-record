# Pet Health Record

[![CI](https://github.com/Ethan-Barton/pet-health-record/actions/workflows/ci.yml/badge.svg)](https://github.com/Ethan-Barton/pet-health-record/actions/workflows/ci.yml)

Pet owners lose track of boosters, and vets waste appointment time rebuilding a pet's history from memory and a drawer of discharge sheets. Pet Health Record keeps each pet's vaccines, medications, weight and vet visits (with the paperwork attached) in one place. It emails the owner a week before a vaccine or a monthly preventative is due, and creates a read-only link to one pet's record for a vet or sitter. The link expires on its own and can be revoked at any time.

**Live demo:** _coming soon_ · click **Try the demo** to explore a read-only account with three pets.

![Pet overview: upcoming vaccines and doses, details, weight trend, current medications and recent visits](docs/pet-overview.png)

## Features

- **Accounts:** sign up, log in, log out, password reset by email. Server-side sessions with sliding expiry.
- **Pets:** species, breed, birth date (age shown the way vets say it), sex and spay/neuter status, microchip, photo, notes.
- **Weight log:** kg or lb input, change between entries, and a trend chart.
- **Vaccinations:** status from the most recent dose of each vaccine (an older dose is marked superseded once a booster is logged): up to date, due soon, overdue.
- **Medications:** dose and a structured frequency, so the app can compute the next dose of a monthly preventative.
- **Vet visits:** notes plus attached PDFs and photos, uploaded straight to object storage.
- **Reminders:** a daily job emails each owner one digest of what's due in the next 7 days.
- **Share links:** a read-only record for one pet with an expiry, a view count and instant revocation.
- **Read-only demo account,** so visitors can't change the shared data.

## Architecture

```mermaid
flowchart LR
  Browser -->|pages, Server Actions| Next[Next.js 16 App Router<br/>on Vercel]
  Browser -->|PUT file to signed URL| Storage[(S3 / Cloudflare R2)]
  Next -->|Prisma + pg| DB[(PostgreSQL)]
  Next -->|sign upload and download URLs| Storage
  Cron[Vercel Cron, daily] -->|GET /api/cron/reminders| Next
  Next -->|reminder digests, reset links| Resend[Resend]
  Next -.->|errors| Sentry[Sentry]
  Vet[Vet or sitter] -->|/share/token| Next
```

| Layer      | Choice                                                | Why                                                                  |
| ---------- | ----------------------------------------------------- | -------------------------------------------------------------------- |
| App        | Next.js 16 (App Router, Cache Components), TypeScript | Server Components, Server Actions and route handlers in one codebase |
| UI         | Tailwind CSS 4                                        | Fast, consistent styling                                             |
| Database   | PostgreSQL + Prisma 7 (`@prisma/adapter-pg`)          | Relational data with real constraints and indexes                    |
| Auth       | Hand-rolled sessions (see decisions)                  | Shows how sessions actually work                                     |
| Files      | S3 / R2 with presigned URLs                           | Uploads bypass the app server                                        |
| Email      | Resend                                                | Simple transactional email                                           |
| Jobs       | Vercel Cron                                           | Daily reminder run                                                   |
| Tests      | Vitest, Playwright                                    | Unit and database tests, plus browser tests of the main flows        |
| Monitoring | Sentry (optional)                                     | Production errors, with health data and share tokens scrubbed        |

### Code map

```
prisma/schema.prisma        data model (users, sessions, pets, records, reminders, share links)
prisma/seed.ts              demo + dev accounts; SEED_LOAD_USERS=N adds bulk data for load tests
src/lib/auth/               password hashing, session tokens, current user
src/lib/data.ts             data access layer: every pet read is scoped to its owner
src/lib/reminders.ts        pure scheduling logic (next dose, vaccine status), unit tested
src/lib/reminder-job.ts     the daily job: schedule, claim, send, release on failure
src/lib/storage.ts          S3/R2 presigning, with a local-disk stand-in for development
src/app/actions/            Server Actions (every one re-checks the session and ownership)
src/app/(app)/              signed-in pages
src/app/share/[token]/      public read-only record
e2e/                        Playwright tests
test/                       integration tests against Postgres
```

## Running it locally

Requirements: Node 22+, and either Docker or nothing else at all (see option B).

```bash
git clone https://github.com/Ethan-Barton/pet-health-record.git
cd pet-health-record
npm install
cp .env.example .env
```

**Option A: Postgres in Docker**

```bash
npm run db:up          # docker compose up -d db
npm run db:deploy      # apply migrations
npm run db:seed        # demo + dev accounts
npm run dev
```

**Option B: no Docker.** Prisma ships a local Postgres server:

```bash
npx prisma dev -n pet-health-record --detach   # prints a postgres:// URL
# put that URL in .env as DATABASE_URL, then:
npm run db:deploy && npm run db:seed && npm run dev
```

Open http://localhost:3000. Click **Try the demo** for the read-only account, or log in as `owner@example.com` (the local-only password is in `prisma/seed.ts`) to try writes. Emails (reminders, password resets) print to the server console until you set `RESEND_API_KEY`. Uploaded files go to `./.uploads` until you set `STORAGE_DRIVER=s3`.

To trigger the reminder job by hand:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/reminders
```

### Environment variables

| Variable                               | Required   | Purpose                                                 |
| -------------------------------------- | ---------- | ------------------------------------------------------- |
| `DATABASE_URL`                         | yes        | Postgres connection string                              |
| `AUTH_SECRET`                          | yes        | Signs local upload URLs                                 |
| `APP_URL`                              | yes        | Base URL for email and share links                      |
| `CRON_SECRET`                          | production | Bearer token Vercel Cron sends to the reminder endpoint |
| `RESEND_API_KEY`, `EMAIL_FROM`         | production | Sending email; without a key, emails are logged         |
| `STORAGE_DRIVER`, `S3_*`               | production | `s3` plus bucket credentials (AWS S3 or Cloudflare R2)  |
| `SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN` | optional   | Error monitoring                                        |
| `REMINDER_LEAD_DAYS`                   | optional   | How far ahead reminders go out (default 7)              |
| `DEMO_EMAIL`                           | optional   | Which seeded account is the read-only demo              |

## Scripts and tests

| Command             | What it does                                                       |
| ------------------- | ------------------------------------------------------------------ |
| `npm run dev`       | Development server                                                 |
| `npm run lint`      | ESLint                                                             |
| `npm run typecheck` | Generates route types, then `tsc --noEmit` (strict mode)           |
| `npm run format`    | Prettier                                                           |
| `npm test`          | Vitest: unit tests, plus reminder-job tests against Postgres       |
| `npm run test:e2e`  | Playwright: sign up → add pet → vaccine → share → revoke, and more |
| `npm run db:studio` | Browse the database                                                |

CI (`.github/workflows/ci.yml`) starts Postgres, migrates and seeds it, then runs lint, formatting, type-check, tests, a production build and the Playwright suite on every push.

## Deploying

1. Create a Postgres database (Neon or Supabase) and run `npx prisma migrate deploy` against it, then `npm run db:seed` for the demo account (the dev account is only created when `APP_URL` is localhost).
2. Create an R2 bucket with an API token, and allow `PUT` and `GET` from your domain in its CORS rules.
3. Verify a sending domain in Resend.
4. Import the repo into Vercel and set the environment variables above. `vercel.json` schedules the reminder job daily at 14:00 UTC.

## Decisions and tradeoffs

- **Hand-rolled sessions instead of Auth.js.** The flows here are email and password plus a reset link, which Auth.js leaves to you anyway, and its v5 is still in beta. A session is a random 256-bit token in an `httpOnly`, `SameSite=Lax` cookie. Only its SHA-256 hash is stored, so a database leak can't be replayed as a login. Sessions slide: any use in the second half of their 30 days extends them. A password reset signs out every device. Passwords use Node's built-in scrypt at OWASP's parameters, so there are no native modules to break serverless builds.
- **Authorization lives next to the data.** `proxy.ts` only bounces signed-out visitors early. Every page reads through `src/lib/data.ts`, which scopes queries to the signed-in owner, and every Server Action re-checks the session and ownership itself.
- **Read-only demo instead of a nightly reset.** Demo users get a flag, and every write path rejects them. A reset job would still let one visitor vandalize the demo for everyone until the next reset.
- **Reminders are idempotent by construction.** A `Reminder` row is unique per (vaccine or medication, due date), so the scheduling step can run any number of times. Sending claims each row with a conditional update (`sentAt IS NULL`), so two overlapping runs can't double-send, and a failed email releases its claim for tomorrow's run. Owners get one digest, not one email per item.
- **Structured medication frequency.** Free-text frequency ("once a month") can't drive reminders, so frequency is an enum. Only intervals of two weeks or longer are emailed: a daily pill would turn into daily spam, while monthly heartworm and flea preventatives are what owners actually forget.
- **A booster supersedes the previous dose.** Status comes from the latest dose of each vaccine (matched case-insensitively). Without that, logging this year's rabies shot would leave last year's "overdue" warning up forever.
- **Dates are calendar dates.** Due dates and birth dates are Postgres `date` columns handled in UTC throughout, so a vaccine due on the 16th is due on the 16th in every time zone.
- **Direct-to-storage uploads.** The server validates type and size, then signs a 5-minute URL that also locks the content type and length. It records the file only after confirming the object exists at the promised size. Locally, a signed route handler stands in for the bucket, so the browser code is identical in development and production.
- **Share tokens are stored in plain text.** Owners need to re-copy a link, so it's stored as is. The tradeoff is mitigated: tokens have 256 bits of entropy, links always expire (at most 90 days), and they can be revoked. Share pages send `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex`. Sentry events have tokens scrubbed from URLs.
- **Fresh reads, no data cache (yet).** Pages read straight from Postgres on every request and stream in behind Suspense boundaries, so a write never shows stale data. Adding `use cache` with per-owner tags is a deliberate experiment for the performance case study, not a default.
- **No chart library.** The weight chart is about 60 lines of server-rendered SVG. It works on the share page and in print with no client JavaScript.

## Roadmap

- [ ] Performance case study: seed thousands of users (`SEED_LOAD_USERS`), write k6 scenarios, measure p50 and p95 latency, fix bottlenecks, and publish before and after numbers
- [ ] Rate limiting on log in, sign up and password reset
- [ ] Deploy with a custom subdomain, R2, Resend and Sentry
- [ ] Stretch: paste a visit summary and extract medications with an LLM, PDF export, households, offline PWA
