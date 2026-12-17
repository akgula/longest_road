# Provisional code

The walking skeleton (#2) shipped before the app's screens were designed. Its UI exists to prove that sign-in, the database and deploys work end to end. It is not a design to follow.

**The agreed designs are in [`docs/design/`](../design/README.md).** It has the look, the app shell and the Group switcher, and explains how every other screen gets designed inside its own ticket before it is built.

## Provisional: change or delete freely

Build to the agreed designs, not to these files. If a design leaves one of them out, delete it rather than keep it alive.

- The signed-out landing page, the sign-in and sign-up pages, and the 404 page under `src/app/`.

## Settled: build on these

- The app shell, Group switcher and New / Rename Group drawer built by #12 (`src/app/groups/[groupId]/layout.tsx`, `src/components/app/`), to the agreed design.
- The Games, Record Game and Players screens, the Add Guest drawer, and the shared Player avatar, Player row, Player picker and empty state built by #6 (`src/app/groups/[groupId]/games`, `record`, `players`, `src/components/app/`), to the agreed design.
- The Leaderboard, the Player page and the Players rows that open it, built by #3 (`src/app/groups/[groupId]/leaderboard`, `players/[playerId]`), with the shared Stat figures and Victory medal (`src/components/app/`), to the agreed design. Stats are counted on read by `src/server/domain/stats.ts`.
- The Head-to-Head tab and the Player page's "Head-to-Head with you" button, built by #4 (`src/app/groups/[groupId]/head-to-head`), with the shared Avatar strip, Form strip and Spotlight Game card (`src/components/app/`). The record is counted on read by `headToHeadOf` in `src/server/domain/stats.ts`.
- Invites and Claims, built by #5: the `invite` table (one live Invite per Guest, replaced or accepted ones kept so their links can say "no longer valid"), the Admin-only Invite button and drawer on a Guest's Player page, the public Invite page at `/invite/[token]` (outside the app frame) with its auto-accept on `?accept=1` after sign-in, and the shared Copy-link control (`src/components/app/copy-link.tsx`). A Claim turns the Guest's `player` row into a Member in place, so its Games stay attached. The rules live in `src/server/domain/invite.ts`.
- Correcting Games, built by #7: the Game page at `/groups/[groupId]/games/[gameId]` (opened from Game cards, Victory medals and the Spotlight Game card, with `?from=` remembering the way back and the lit tab, see `src/components/app/game-page-origin.ts`), Edit Game at `.../edit` on the shared `GameForm` (`src/components/app/game-form.tsx`, which Record Game also uses), and the shared Confirmation dialog and Mini Game card (`src/components/app/`). Only Admins can `game.update` and `game.delete`; the rules live in `src/server/domain/game.ts`.
- The Public Stats Page, built by #8: `/stats/[slug]` (public in `src/middleware.ts`), shown in the plain frame (`src/components/app/plain-frame.tsx`, which the Invite page also uses) when signed out and in the app frame (`src/components/app/app-frame.tsx`) with no tab lit for a signed-in non-member, while a Member is sent to the Group's Leaderboard tab. The lookup by the Group's `public_slug` (`publicStatsOf` in `src/server/domain/public-stats.ts`) returns only what the page shows. The shared Leaderboard board (`src/components/app/leaderboard-board.tsx`: podium, table from 4th, tie-break note) is used by the Leaderboard tab and this page, and the Admin-only Share the Leaderboard drawer is `src/components/app/share-leaderboard.tsx`. The ranking (wins, Head-to-Head among those level on wins, Win Rate, most recent win, name; no shared ranks) lives in `src/server/domain/ranking.ts`.
- Roles, built by #9: the Owner-only `player.changeRole` (rules in `src/server/domain/role.ts`: only a Member or Admin other than the Owner can change role, so the Owner stays an Admin), the shared Role badge (`src/components/app/role-badge.tsx`) on the Players tab rows and the Player page, and the Owner-only Make Admin / Remove Admin button and confirmation on the Player page (`src/components/app/change-role.tsx`). A role is read on every request, so a change takes effect at once.
- Guests: a `player` row with a `guest_name` and no user id, kept either a Guest or a Member by the check on `player`. #6 uses them as they are.
- The look in `docs/design/`: the theme in `src/styles/globals.css` (shadcn neutral with the dark brick red primary), the Geist font, and Clerk's shadcn theme.
- The shadcn components in `src/components/ui/`: official shadcn/ui, used as they come.
- The stack: Next.js, tRPC, Drizzle on Neon, Clerk, Tailwind, pnpm and Vercel.
- ADR 0001: Clerk's user id is the only Clerk data in our database.
- The tRPC procedure tiers: public, signed-in, Member, Admin and Owner.
- The batched, cached Profile lookup.
- The test seam: the server-side tRPC caller against PGlite migrated with the app's migrations.
- The browser-side tRPC client (`src/trpc/react.tsx`) on `@trpc/tanstack-react-query`: components call `useTRPC()` and pass its `mutationOptions` / `queryOptions` to TanStack Query's own `useMutation` / `useQuery`. Server components call procedures through the cached caller in `src/trpc/server.ts`.
- The component test seam: tests live in `tests/`, mirroring `src/`. `*.test.tsx` files run in jsdom and render through `renderWithApp` in `tests/support/render.tsx`, which fakes tRPC procedures at the client link and stands in for Next's router and Clerk.
