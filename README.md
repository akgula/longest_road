# Longest Road

Record the Catan Games your Group plays and see who has been winning. Terminology follows [`GLOSSARY.md`](GLOSSARY.md); architecture decisions live in [`docs/adr/`](docs/adr/).

## Stack

Next.js (App Router) + tRPC + Tailwind from create-t3-app, Clerk for identity only ([ADR 0001](docs/adr/0001-clerk-for-identity-only.md)), Postgres on Neon through Drizzle and Drizzle migrations, and shadcn/ui.

## Local development

1. `npm install`
2. Copy `.env.example` to `.env` and fill in a Postgres `DATABASE_URL` and the Clerk keys from the Clerk dashboard.
3. `npm run db:migrate` to apply the migrations in `drizzle/`.
4. `npm run dev`

After changing `src/server/db/schema.ts`, run `npm run db:generate` to write a new migration and commit it.

## Tests

`npm test` runs the scenario tests. They call the tRPC router server-side with a test context (a Clerk user id or none, plus a stubbed Profile lookup) against an in-memory Postgres (PGlite) migrated with the app's own Drizzle migrations. No database or Clerk account is needed. Start new scenarios from `createTestApp` in `src/test/test-app.ts`.

## Deploying to Vercel

1. Import the repository into Vercel.
2. Add Neon from the Vercel Marketplace and connect it to the project. This sets `DATABASE_URL`.
3. Add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` to the project's environment variables.
4. Deploy. Vercel runs the `vercel-build` script, which applies pending migrations before `next build`.
