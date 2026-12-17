# #4 Head-to-Head

Screens for ticket #4. Vocabulary follows `GLOSSARY.md`; everything sits inside the agreed [frame](README.md).

| Screen                                                   | Status           |
| -------------------------------------------------------- | ---------------- |
| [Head-to-Head](#head-to-head)                            | Agreed and built |
| [Player page button](#player-page-head-to-head-with-you) | Agreed and built |

The screenshots were taken from a throwaway prototype with fake data and fake Profile pictures. Its fake history (Ahmet and Cem: 12–8–20 over 40 Shared Games) is only there to fill the screen; the issue's 3–2–5 example belongs to the "Sunday season" scenario test.

## Head-to-Head

The Head-to-Head tab: pick two Players of the Group and see their record over their Shared Games.

<img src="img/head-to-head.png" width="260" alt="Head-to-Head on a phone: two rows of avatars labelled Player 1 (Ahmet ringed in red) and Player 2 (Cem ringed in red), with vs and a swap button between them. Below, a scoreboard card: Ahmet with a crown and 12 wins in red, 20 draws in the middle, Cem with 8 wins, a red-grey-black split bar and 40 Shared Games. Then Recent form: a sideways strip of W, L and D dots with month labels, the newest W on the right ringed as selected, and under it that Game's card tagged Ahmet won"> <img src="img/head-to-head-start.png" width="260" alt="Head-to-Head as it opens: Ahmet is picked as Player 1, nobody as Player 2, and a dashed box reads Pick a second Player, See how Ahmet does against them"> <img src="img/head-to-head-no-shared-games.png" width="260" alt="Ahmet and Oya picked, with a dashed box reading No Shared Games yet, Ahmet and Oya haven't played a Game together">

### Decisions

- **Picking: two avatar strips**, one labelled **Player 1**, one **Player 2**, with a divider between them holding "vs" and a **swap** button (lucide `ArrowLeftRight`, ghost icon `Button`, 44 px). Each strip is every Player of the Group as a 48 px avatar with their short name under it, in one row that **scrolls sideways** inside a shadcn `ScrollArea` with a horizontal `ScrollBar`. Tap an avatar to pick it for that side. See [Avatar strip](#shared-patterns-this-ticket-sets).
- **It opens with you as Player 1** and nobody as Player 2.
- **The record: a scoreboard card.** A shadcn `Card` with three columns: Player 1 on the left, draws in the middle, Player 2 on the right. Each side has a 56 px avatar, the short name, the Player's wins as a big number (`text-5xl font-semibold tabular-nums`) and "wins" under it ("win" for 1). The middle has the draws (`text-2xl`, muted) and "draws" ("draw" for 1). The leader gets a red `Crown` above their avatar, a `ring-2 ring-primary` on it, and their number in `text-primary`. Under the columns is a **split bar** (8 px, rounded): Player 1's wins in `bg-primary`, draws in `bg-muted`, Player 2's wins in `bg-foreground/70`, each as wide as its share. Under the bar, a muted `text-xs` line labels the shares: "{Player 1} 30%" on the left, "Draws 50%" in the middle and "{Player 2} 20%" on the right (whole percents that always add up to 100: any leftover point goes to the share with the largest remainder), so a one-sided bar, such as after a single Shared Game, still reads as a result. Last comes a muted line, "40 Shared Games".
- This is the chess-style **W–L–D from Player 1's side**: Player 1's wins are the wins, Player 2's wins are the losses, and every Shared Game neither of them won is a draw.
- **Under the record: Recent form**, a strip of **every Shared Game** as a W / L / D dot, from Player 1's side, **oldest on the left and newest on the right**. It scrolls sideways on its own inside a shadcn `ScrollArea` with a horizontal `ScrollBar`, and opens scrolled to the newest end. See [Form strip](#shared-patterns-this-ticket-sets).
- **Tapping a dot shows that Game** in one card under the strip: a [Spotlight Game card](#shared-patterns-this-ticket-sets) with the two picked Players lit and a tag saying whose Game it was. When the page opens or the pair changes, the newest Game is selected. _Since #7: tapping the card opens that [Game page](7-correcting-games.md#game-page), with "‹ Head-to-Head" to come back._
- **Empty states** (the shared P3 empty state, no action):
  - Only one Player picked (how the tab opens): lucide `Swords`, "Pick a second Player", "See how {short name} does against them." If neither is picked: "Pick two Players", "See how they do when they play each other."
  - Two Players with no Shared Games: lucide `Users`, "No Shared Games yet", "{A} and {B} haven't played a Game together."

### Small details (decided, not asked)

- **The pair is in the URL**: `/groups/[groupId]/head-to-head?a={playerId}&b={playerId}`. Picking or swapping replaces the URL (`router.replace`, no scroll), so a pair can be linked to and the back button doesn't step through every tap. With no `a`, Player 1 is the viewer's own Player; an empty `a` (`?a=&b={playerId}`, after swapping when only Player 1 was picked) leaves Player 1 empty; with no `b`, Player 2 is empty. An id that isn't a Player of this Group is treated as not picked.
- **Strip order**: P4 Player order (Members first, then Guests, each A–Z), the same in both strips. Every Player is listed, including those with no Games.
- **Strip states**: the picked avatar has `ring-2 ring-primary ring-offset-2` and its name is `font-semibold text-primary`. Unpicked avatars are at `opacity-70` with muted names. The Player picked on the **other** side is faded (`opacity-30`) and disabled, so a Player can't face themselves. Tapping the picked avatar again does nothing.
- **Swap** exchanges Player 1 and Player 2 and is disabled while neither is picked.
- **Short names** use the Leaderboard's rule (`shortNames`, e.g. "Elif D." and "Elif Ş."), applied across the whole Group's Players. The Spotlight Game card uses them too, for the Winner's name as well as the tag.
- **Ties**: when wins are equal, neither side gets the crown, the ring or the red number.
- "1 Shared Game" / "N Shared Games".
- **Form strip**: the section heading "Recent form" is an `h2` (`text-lg font-semibold`), with "{Player 1's short name}'s side · newest →" on the right in muted `text-xs`. Dots are 32 px in 44 px tap targets. Each dot has the month (`Dec`) under it in muted 10 px text, but only on the first dot of each month. A month in a past year adds the year (`Dec 25`). The selected dot gets `ring-2 ring-ring ring-offset-2` and doesn't grow (growing made the strip spill sideways in the prototype). Screen readers hear each dot as "Ahmet won, Sun 13 Dec" / "Draw, Sun 29 Nov", and the selected one is `aria-pressed`.
- **Outcome colours**, shared by the dots and the card's tag: Player 1 won is `bg-primary text-primary-foreground`, Player 2 won is `bg-foreground/85 text-background`, a draw is outlined (`border text-muted-foreground`).
- **Order of Shared Games**: by date, then the one recorded last, like the Games tab.
- All Shared Games load at once, like the Games tab.
- The record and the form strip are computed on read, so a new Game shows straight away.
- **Desktop (≥ `md`)**: the same single column (`max-w-2xl`). The strips still scroll when the Group has more Players than fit.

### Components

shadcn `ScrollArea` + `ScrollBar` (**new**: add it with `pnpm dlx shadcn@latest add scroll-area`), `Card`, `Button`, `Avatar`, `AvatarGroup`; the app's Player avatar, empty state and `PlayedOn`; lucide `ArrowLeftRight`, `Crown`, `Swords`, `Users`.

### Beyond the ticket

The form strip and the Game card go further than #4's acceptance criteria, which ask only for the W–L–D record. The product owner chose them while designing. They need one more read: the Shared Games of the two Players, each with its Players and Winner (the same shape as a Games-tab `RecordedGame`), scoped to the Group like every other stat. The W–L–D counts should still come from SQL aggregation, as the ticket asks. Raise it in the PR as an agreed addition.

## Player page: Head-to-Head with you

<img src="img/player-page-head-to-head.png" width="260" alt="Cem's Player page: back button, avatar, Cem Kaya, three stat cards (9 Wins, 43 Games, 21% Win Rate), then a full-width outline button with a swords icon reading Head-to-Head with you, then Victories">

- The [Player page](3-leaderboard-and-player-stats.md#player-page) gets a full-width **outline** `Button` (`h-11`, lucide `Swords`), **"Head-to-Head with you"**, between the Stat figures and Victories.
- It opens the Head-to-Head tab with **you as Player 1** and this Player as Player 2 (`?a={your playerId}&b={this playerId}`). The Head-to-Head tab is lit there.
- It is **hidden on your own Player page**.

## Shared patterns this ticket sets

- **Avatar strip** (P8): a one-row, sideways-scrolling list of every Player as a 48 px avatar with the short name under it (64 px wide items), inside a shadcn `ScrollArea` with a horizontal `ScrollBar`. It bleeds to the screen edges (`-mx-4`, content `px-4`). The picked one is ringed in primary. It's a compact **single-pick** alternative to the P4 Player picker, for picking without a list.
- **Form strip** (P9): a sideways-scrolling `ScrollArea` row of round W / L / D dots in the outcome colours above, oldest to newest, opening scrolled to the newest, with month labels and a tappable selected dot.
- **Spotlight Game card** (P10): the Games tab's Game card (from #6), for a Game seen from two Players' side. It has the same layout: the Winner's column on the left, then one right-aligned column with the date's line above the others' `AvatarGroup`. Changes:
  - The two picked Players are **lit** (first in the group, `ring-2 ring-foreground`), and everyone else is faded (`opacity-35 grayscale`). If the Winner is neither picked Player, the Winner's column is at `opacity-60`.
  - A **tag** takes the right end of the date's line, where the Game card has its date, and the date moves to the start of that line. Under it, the avatars stay right-aligned. The tag reads "{Player 1} won", "{Player 2} won" or "Draw", as a small rounded `text-xs font-semibold` pill in the outcome colours.
  - It's built as its own component next to the Game card.
- **Six-Player Games** (found while building #4): the date and the tag used to sit in their own column on the right, and five other avatars pushed them aside. Both cards now put the date (and the tag) on a line above the avatars, in the same column, so all six Players stay at full size.
- **Right-aligned cards** (agreed while building #4, prototype variant B): on both cards the date's line and the avatars are right-aligned, so spare room falls in the middle of the card, between the Winner and the rest. On the Game card the date sits at the right edge; on the Spotlight card the tag takes that spot and the date starts the line.
- **Guest colours** (P3, agreed while building #4, prototype variant "soft"): a Guest's avatar is tinted in one of eight soft colours (`bg-{colour}-100`, initials in `text-{colour}-800`, dashed border in `border-{colour}-400`): amber, lime, emerald, teal, sky, blue, indigo and violet. Reds and pinks are left out so nothing reads as the accent. The colour comes from the Guest's id, so a Guest has the same colour on every screen and every visit; two Guests can share one. Faded avatars stay grey (`grayscale`), so lit Players still stand out.
- **Player page** (P7): Head-to-Head is added as the "Head-to-Head with you" button, as #3 planned.
