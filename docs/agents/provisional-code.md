# Provisional code

The walking skeleton (#2) shipped before the app's screens were designed. Its UI exists to prove that sign-in, the database and deploys work end to end. It is not a design to follow.

## Provisional: change or delete freely

Build to the agreed designs, not to these files. If a design leaves one of them out, delete it rather than keep it alive.

- Every page and layout under `src/app/`:
  - the landing page;
  - the sign-in, sign-up and profile pages;
  - the app shell header;
  - the Groups list and the Group page;
  - the 404 page.
- `src/components/app/`: the Group switcher and the create-Group form.
- The look:
  - the shadcn components in `src/components/ui/`;
  - the theme in `src/styles/globals.css`;
  - Clerk's shadcn theme;
  - the Geist font.
- Small rules nobody agreed on: the 60-character Group name limit (`src/lib/group-rules.ts`) and the "Unnamed player" fallback name.
- The browser-side tRPC client (`src/trpc/react.tsx`) and `@trpc/react-query`, which is deprecated in favour of `@trpc/tanstack-react-query`.
- The `guest_name` column and the guest-or-member check on `player`. They were added ahead of the Guest ticket, which should reshape them as it needs.

## Settled: build on these

- The stack: Next.js, tRPC, Drizzle on Neon, Clerk, Tailwind, pnpm and Vercel.
- ADR 0001: Clerk's user id is the only Clerk data in our database.
- The tRPC procedure tiers: public, signed-in, Member, Admin and Owner.
- The batched, cached Profile lookup.
- The test seam: the server-side tRPC caller against PGlite migrated with the app's migrations.
