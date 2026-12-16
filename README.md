# Longest Road

Record the Catan Games your Group plays and see who has been winning. Terminology follows [`GLOSSARY.md`](GLOSSARY.md); architecture decisions live in [`docs/adr/`](docs/adr/).

## Stack

Next.js (App Router) + tRPC + Tailwind from create-t3-app, Clerk for identity only ([ADR 0001](docs/adr/0001-clerk-for-identity-only.md)), Postgres on Neon through Drizzle and Drizzle migrations, and shadcn/ui.

## Environments

Each environment has its own Neon database branch. Until the app has its own domain, every environment uses the development instance of the Clerk application "Longest Road": Clerk production instances can't run on `*.vercel.app`.

| Environment                            | Neon branch                                                         | Clerk instance |
| -------------------------------------- | ------------------------------------------------------------------- | -------------- |
| Production (Vercel, from `main`)       | `main`                                                              | Development    |
| Preview (Vercel, any other Git branch) | `preview/<git-branch>`, created from `main` by the Neon integration | Development    |
| Local (`.env`)                         | `dev`                                                               | Development    |

## Local development

1. `pnpm install` (pnpm is pinned in `package.json`; `corepack enable` provides it)
2. Copy `.env.example` to `.env` and fill it in:
   - `DATABASE_URL`: the pooled connection string of the Neon `dev` branch (Neon Console → Branches → `dev` → Connect). Never use the `main` branch locally.
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`: the development keys from the Clerk Dashboard (Configure → API keys).
3. `pnpm db:migrate` to apply the migrations in `drizzle/` to the `dev` branch.
4. `pnpm dev`

Keep everything in `.env`, not `.env.local`: `drizzle-kit` reads only `.env`. Don't run `vercel env pull` into it, because Vercel's variables point at the production branch. `clerk env pull` writes `.env.local`, so move any keys it writes into `.env`.

After changing `src/server/db/schema.ts`, run `pnpm db:generate` to write a new migration and commit it.

## Tests

`pnpm test` runs the scenario tests. They call the tRPC router server-side with a test context (a Clerk user id or none, plus a stubbed Profile lookup) against an in-memory Postgres (PGlite) migrated with the app's own Drizzle migrations. No database or Clerk account is needed. Start new scenarios from `createTestApp` in `tests/support/test-app.ts`.

## Linting and formatting

- `pnpm lint` runs ESLint: Next.js's Core Web Vitals rules, typescript-eslint's type-checked recommended and stylistic rules, and a ban on `as` type assertions (`as const` is allowed). `pnpm lint:fix` fixes what it can.
- `pnpm format` formats everything with Prettier, sorting Tailwind classes; `pnpm format:check` only reports.

## Deploying to Vercel

1. Import the repository into Vercel. In Settings → Build and Deployment, set Framework Preset to Next.js; Vercel picks "Other" if the repository had no app when it was imported, and then serves only `public/`.
2. Add Neon from the Vercel Marketplace and connect it to the project (Storage → the database → Projects → ⋮ → Update Project Connection):
   - Environments: Production and Preview, not Development.
   - Create database branch for deployment: Preview only, so each Git branch gets its own `preview/<git-branch>` database.
   - Require active resource branch before deploy: on, so a preview build never falls back to the production database.
3. In Settings → Environment Variables, add for Production and Preview:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (type Config) and `CLERK_SECRET_KEY` (type Secret), the Clerk development keys.
   - `ENABLE_EXPERIMENTAL_COREPACK=1` (type Config), so Vercel installs with the pnpm version pinned in `package.json`.
4. Deploy. Vercel runs the `vercel-build` script, which applies pending migrations to the deployment's own branch before `next build`.

Neon deletes a preview branch only once all of its Vercel deployments are deleted, so old preview branches can pile up in the Neon Console.

When the app gets a domain, create a Clerk production instance for it and put its `pk_live_`/`sk_live_` keys in the Production environment only. Preview keeps the development keys.
