# #8 Public Stats Page

Screens for ticket #8. Vocabulary follows `GLOSSARY.md`. The Leaderboard and the share link sit inside the agreed [frame](README.md); the Public Stats Page sits inside it for anyone signed in, and outside it for anyone signed out.

| Screen                                            | Status |
| ------------------------------------------------- | ------ |
| [Leaderboard podium](#leaderboard-podium)         | Agreed |
| [Ranking and tie-breaks](#ranking-and-tie-breaks) | Agreed |
| [Share the Leaderboard](#share-the-leaderboard)   | Agreed |
| [Public Stats Page](#public-stats-page)           | Agreed |

The screenshots were taken from a throwaway prototype with fake data and fake Profile pictures. In them, Ahmet (an Admin) is the viewer. The link shows a made-up address; the real one uses the app's own address.

**This ticket changes the Leaderboard #3 built.** While designing the Public Stats Page, the product owner asked for the public page and the Group's own Leaderboard tab to **look the same**, chose a podium for both, and replaced shared ranks with tie-breaks. So #8 also rebuilds the Leaderboard tab and changes the ranking in `leaderboardOf` (`src/server/domain/stats.ts`). Members see the new ranking too, so "same ranking as for Members" still holds. Raise both in the PR as agreed additions beyond the ticket. [#3's Leaderboard section](3-leaderboard-and-player-stats.md#leaderboard) points here.

## Leaderboard podium

The top three stand on a podium, and everyone else follows in the table #3 agreed. This is the board on the **Leaderboard tab** and on the **Public Stats Page**. Both use the same component (see [Leaderboard board](#shared-patterns-this-ticket-sets)). (Prototype variant "Podium".)

<img src="img/leaderboard-podium.png" width="260" alt="Leaderboard tab on a phone: a podium with Deniz second on the left (11 wins, 29 Games · 38%, a grey step marked 2), Cem first in the middle with a small red crown above his red-ringed avatar (14 wins, 31 Games · 45%, a tall red step marked 1), and Ahmet third on the right, his name in red because he is the viewer, on a lightly tinted step marked 3. Below, a table with #, Player, Wins, Games and Win Rate from Burak in 4th to Zeynep in 8th, and the muted line Level on wins? Head-to-Head decides, then Win Rate."> <img src="img/leaderboard-podium-two.png" width="260" alt="The podium with only two Players: Deniz second and Cem first, and the third place an empty grey circle with a dash for a name over a faint dashed step marked 3"> <img src="img/leaderboard-tie-break.png" width="260" alt="Cem and Deniz both have 14 wins; Cem is first on Head-to-Head even though Deniz has the higher Win Rate (48% vs 45%). Mert and Elif D. both have 5 wins in 22 Games and are 5th and 6th, not both 5th">

### Decisions

- **A podium for the top three, then the table.** The podium sits under the page's title, with the steps in the order 2nd, 1st, 3rd. From 4th down it's [#3's compact table](3-leaderboard-and-player-stats.md#leaderboard) as it is, numbered from 4.
- **Each podium spot**, top to bottom:
  - for 1st only, a small red lucide `Crown` (`size-5 fill-primary/15 text-primary`) **above the avatar**, like the Winner on a Game card;
  - the avatar: 64 px with `ring-2 ring-primary` for 1st, 48 px for 2nd and 3rd;
  - the short name (same rule as the table; `font-semibold` for 1st), truncated with "…";
  - "**14** wins" (the number `font-semibold`, "win" when it's 1);
  - "31 Games · 45%" in muted `text-xs`, so the top three keep the table's figures;
  - the step, showing the place number: 1st `h-24`, `bg-primary text-primary-foreground`; 2nd `h-16` and 3rd `h-11`, `bg-muted text-muted-foreground`. Steps are equal width with `rounded-t-lg`, and a `border-b` runs under the podium.
- **The crown is only on the podium.** The table no longer has a crown, because it starts at 4th.
- **Fewer than three Players**: each missing place shows a placeholder: a plain 48 px `bg-muted` circle with no initials, a muted "—" for the name, and an empty step with a dashed border and the place number faded. It doesn't look like a Guest (Guests have coloured, dashed initials) and can't be tapped.
- **A note under the board** explains the order: "Level on wins? Head-to-Head decides, then Win Rate." (muted `text-xs`, centred). It's shown whenever two or more Players are listed.
- **On the Leaderboard tab**, tapping a podium spot opens that Player's page, the same as a row. **On the Public Stats Page**, nothing can be tapped.
- **The viewer** (Leaderboard tab only): on the podium, their name is `text-primary` and, on 2nd or 3rd, their step is tinted `bg-primary/10 text-primary`. In the table, their row keeps the `bg-primary/5` tint.
- **Empty state** (no Games): as #3 agreed, the dashed box with `Trophy`, "No Games yet" and **Record Game** on the Leaderboard tab. The public page's wording is under [Public Stats Page](#public-stats-page).

### Small details (decided, not asked)

- The podium spot is a link the full width of its column, pressing shows `bg-muted`, and screen readers hear the same label as a row ("1. Cem Kaya: 14 wins, 31 Games, 45% Win Rate").
- With one Player, both 2nd and 3rd are placeholders.
- Numbers use `tabular-nums`, as in the table.

### Components

shadcn `Avatar` (through the Player avatar), `Button`; lucide `Crown`, `Trophy`. **Not an official shadcn component**: shadcn has no podium. It is composed from the Player avatar and plain Tailwind blocks, like the bottom bar. Don't add a third-party podium.

## Ranking and tie-breaks

**There are no shared ranks any more.** Ranks always run 1, 2, 3 … with no gaps. Players are ordered by:

1. **Wins**, most first.
2. **Head-to-Head among the Players level on wins**: most wins in Games against the other level Players (Games this Player won where at least one of the other level Players also played). With two level Players this is exactly their [Head-to-Head](4-head-to-head.md) record.
3. **Win Rate**, highest first (compared exactly, not as rounded percentages).
4. **Won most recently**: the Player whose latest won Game is newer (by date, then the one recorded last) goes first.
5. **Name A–Z**, so the order is always the same (only reachable by Players with no wins and the same Win Rate, e.g. two on 0 wins in the same number of Games).

This replaces #3's "Ties" rule (shared ranks that skip, 5, 5, 7) and its "Players tied for first each get the crown". Only Players with at least one Game are listed, as before. The order comes from `leaderboardOf` in `src/server/domain/stats.ts`; the Head-to-Head step needs, for each set of Players level on wins, the count of their wins in Games shared with the others in that set. The same order is used on the Leaderboard tab and the Public Stats Page.

## Share the Leaderboard

How an **Admin** gets the Public Stats Page link. (Prototype variant "Button under table → Drawer".)

<img src="img/share-leaderboard.png" width="260" alt="The Share the Leaderboard drawer over the Leaderboard: the description Anyone with this link can see Sunday Catan's Leaderboard without signing in. They won't see Games or Head-to-Head., a muted box with a link icon and longestroad.app/stats/k3Xq9vB2mTzR7wLp, a full-width red Copy link button and a full-width outline Share button">

### Decisions

- **Button**: a full-width **outline** `Button` (`h-11`, lucide `Globe`), "**Share the Leaderboard**", under the board (after the tie-break note) on the Leaderboard tab. Only **Admins** (which includes the Owner) see it. Members who aren't Admins see the Leaderboard without it.
- Tapping it opens a bottom **`Drawer`**, "**Share the Leaderboard**", with:
  - the description "Anyone with this link can see {Group}'s Leaderboard without signing in. They won't see Games or Head-to-Head.";
  - the shared [Copy-link control](README.md#p11--copy-link-control) with the Public Stats Page link, **Copy link** and **Share…**.
- **One link per Group, for good.** There is **no "Make a new link"** in v1: the link never changes.

### Small details (decided, not asked)

- **Copied**: the toast says "Leaderboard link copied".
- **Share…** shares the title "{Group} Leaderboard", the text "See who's winning at {Group}." and the link.
- **The link**: `/stats/{slug}`, with the Group's unguessable public slug (at least 128 random bits, base64url). It's made the first time an Admin opens the drawer and kept on the Group. While it loads, the Copy-link control shows its Skeleton, as #5 agreed.
- The button is shown even when the Group has no Games yet.
- There is no "See the public page" button: a Member who opens the link goes to the Leaderboard tab anyway (see below).
- Desktop: the same bottom drawer.

### Components

shadcn `Button`, `Drawer`; the Copy-link control (`src/components/app/copy-link.tsx`); lucide `Globe`.

## Public Stats Page

What the link opens, `/stats/{slug}`. Anyone can open it, signed in or not, and it shows **only** the Leaderboard. (Prototype screen "Public Stats Page".)

<img src="img/public-stats.png" width="260" alt="Public Stats Page signed out: a plain top bar with the Longest Road wordmark, the title Sunday Catan with Leaderboard · 48 Games played under it, the same podium and table as the Leaderboard tab with no viewer highlight, the tie-break note, and at the bottom Play in Sunday Catan? Sign in to see your Games and Head-to-Head. over an outline Sign in button"> <img src="img/public-stats-not-member.png" width="260" alt="The same page for someone signed in who isn't in Sunday Catan: the app's top bar with their own Group Friday Night Catan in the Group switcher and their avatar, the title Sunday Catan with Public Leaderboard · 48 Games played, the podium and table, and the bottom bar with no tab lit"> <img src="img/public-stats-empty.png" width="260" alt="Public Stats Page with no Games: the title Sunday Catan, Leaderboard, a dashed box with a trophy icon, No Games yet, Once Sunday Catan records a Game, everyone who played is ranked here by wins., then the Sign in prompt">

### Decisions

- **It depends on who opens it:**
  - **Signed out**: outside the app frame, like the [Invite page](5-invites-and-claims.md#accept-invite): a plain top bar with the "Longest Road" wordmark, then one centred column (`max-w-md`). At the bottom, "Play in {Group}? Sign in to see your Games and Head-to-Head." (muted, centred) over a full-width outline **Sign in** (`h-11`). Sign-in brings the person back to the link.
  - **Signed in, not a Member of this Group**: **inside the app frame**, as for any signed-in screen. The Group switcher shows **their own** current Group (the one last visited), the account menu is on the right, and the bottom bar is there with **no tab lit**. The bottom bar and the Group switcher are their way back to their own Groups; there's no extra button.
  - **A Member of this Group**: goes straight to the Group's own **Leaderboard tab** (`/groups/{groupId}/leaderboard`), with no public page in between. The same happens to someone who signs in from the public page and turns out to be a Member.
- **Content**: the Group name as the page's `h1`, then a muted line, "Leaderboard · {N} Games played" signed out, or "**Public** Leaderboard · {N} Games played" inside the frame (so it's clear this isn't the viewer's own Group). Then the [Leaderboard board](#leaderboard-podium) with nothing to tap and no viewer highlight.
- **Nothing else**: no Games, no Head-to-Head, no Players list, no Player pages, and no Record Game action on this page.
- **No Games yet**: the line reads just "Leaderboard" (or "Public Leaderboard"), and the P3 empty state shows lucide `Trophy`, "**No Games yet**", "Once {Group} records a Game, everyone who played is ranked here by wins.", with no action.

### Small details (decided, not asked)

- "{N} Games played" counts all of the Group's Games ("1 Game played").
- **Sign in** goes to `/sign-in?redirect_url=/stats/{slug}`. New people use Clerk's own sign-up link from there.
- In the frame, the content column is the frame's usual `max-w-2xl`.
- An unknown slug shows the 404 page.
- **The link preview** in a chat: the page title is "{Group} Leaderboard · Longest Road" and the description is "{Leader} leads with {W} wins." ("No Games yet." when empty). No preview image. The page asks not to be indexed (`robots: noindex`).
- **The public lookup by slug** returns only what the page shows: the Group name, its number of Games, and each listed Player's name, picture or Guest colour, wins, Games and Win Rate. Profile lookups go through the same ~5 minute cache.
- Desktop: the same, in the frame's or the `max-w-md` column.

### Components

shadcn `Button`, `Avatar`; the Leaderboard board, the P3 empty state; lucide `Trophy`, `Crown`.

## Shared patterns this ticket sets

- **Leaderboard board** (P14): the podium for the top three (2nd, 1st, 3rd; crown above the leader's avatar; placeholders for missing places), then the compact table from 4th, then the tie-break note. Build it as one component in `src/components/app/`, taking the entries, an optional viewer to highlight and whether spots are links. Used by the Leaderboard tab and the Public Stats Page.
- **Ranking**: wins, then Head-to-Head among those level on wins, then Win Rate, then most recent win, then name. No shared ranks. Anything that ranks Players should use the same order.
- **App shell** (P1): a signed-in screen that belongs to no Group of the viewer (the Public Stats Page of another Group) keeps the frame, with the viewer's own Group in the switcher and **no tab lit**.
- **Copy-link control** (P11): reused as it is for the Public Stats Page link.
