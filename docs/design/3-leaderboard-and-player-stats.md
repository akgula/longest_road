# #3 Leaderboard and Player stats

Screens for ticket #3. Vocabulary follows `GLOSSARY.md`; everything sits inside the agreed [frame](README.md).

| Screen                        | Status                          |
| ----------------------------- | ------------------------------- |
| [Leaderboard](#leaderboard)   | Agreed and built; changed by #8 |
| [Player page](#player-page)   | Agreed and built                |
| [Players rows](#players-rows) | Agreed and built                |

The screenshots were taken from a throwaway prototype with fake data and fake Profile pictures.

## Leaderboard

The Group's ranking, on the Leaderboard tab.

> **Changed by #8.** The top three now stand on a podium above this table, ranks are never shared, and ties are broken by Head-to-Head, then Win Rate. See [#8 Leaderboard podium](8-public-stats-page.md#leaderboard-podium) and [Ranking and tie-breaks](8-public-stats-page.md#ranking-and-tie-breaks). The rest of this section still holds for the table from 4th down; the lines marked _Since #8_ are replaced.

<img src="img/leaderboard.png" width="260" alt="Leaderboard on a phone: a table with columns #, Player, Wins, Games and Win Rate. Cem is first with a red crown instead of a rank number and his first name in bold, the viewer's own row (Ahmet, 3rd) is tinted, Burak and Mert share 5th place, and the two Elifs show as Elif D. and Elif Ş."> <img src="img/leaderboard-empty.png" width="260" alt="Empty Leaderboard: a dashed box with a trophy icon, No Games yet, a line of text and a red Record Game button">

### Decisions

- **A compact table, not cards**: one row per Player. Each row has the rank, the avatar and name, then three right-aligned columns: **Wins**, **Games** and **Win Rate**. A small header row in muted `text-xs` labels the columns (`#`, Player, Wins, Games, Win Rate). Everyone in a typical Group fits on one phone screen, and it reads down the columns. _Since #8: the table starts at 4th, under the podium._
- It fits **360 px wide with no sideways scrolling**. The number columns are narrow (`w-10`, `w-10`, `w-12`), and the "Win Rate" header can wrap onto two lines.
- **First names only**, so the name keeps its width on a phone. When two Players on the Leaderboard share a first name, each gets the first letter of their second word too ("Elif D.", "Elif Ş."). Long names truncate with "…".
- **No Guest badge.** A Guest is marked only by their dashed-circle avatar (P3). This row is the Leaderboard's own; it doesn't change the shared [Player row](README.md#p4--player-row-player-picker-and-player-order).
- **Tapping a row opens the [Player page](#player-page).** The whole row is the link.
- **Empty state** (no Games yet): a dashed box with a lucide `Trophy` icon, "No Games yet", "Once your first Game is recorded, everyone who played is ranked here by wins.", and a primary **Record Game** button.

### Small details (decided, not asked)

- **Ranking**: wins, most first, then Win Rate, highest first. Only Players with at least one Game are listed. _Since #8: wins, then Head-to-Head among those level on wins, then Win Rate, then most recent win, then name. See [Ranking and tie-breaks](8-public-stats-page.md#ranking-and-tie-breaks)._
- **Ties**: Players with the same wins **and** the same Win Rate (compared exactly, not as rounded percentages) share a rank, and the next rank skips (5, 5, 7). Within a shared rank, names are A–Z. _Since #8: no shared ranks; ranks run 1, 2, 3 … with no gaps._
- **The leader**: rank 1 shows a red lucide `Crown` (`text-primary`) instead of "1", and that row's name is `font-semibold`. Players tied for first each get the crown. _Since #8: the leader stands on the podium with the crown above their avatar; only one Player can be first._
- **The viewer's own row** is tinted `bg-primary/5`, the same tint as a ticked row in the Player picker.
- **Numbers** use `tabular-nums`. Wins are `font-semibold`; Games and Win Rate are muted.
- **Win Rate** is a whole percent, rounded ("33%").
- **Short name**: the first word of the Player's name. The letter is added only when two listed Players share a first word, and only when the name has a second word; otherwise the name shows as it is.
- Rows are at least 48 px tall, the rank column is `w-5`, and pressing a row shows `bg-muted`.

### Components

shadcn `Avatar` (through the Player avatar), `Button`; lucide `Crown`, `Trophy`. The table is plain flex rows in an `<ol>`, not shadcn `Table`, so it stays a list of links.

## Player page

One Player's stats and Victories. Every Player has one, at `/groups/[groupId]/players/[playerId]`, and it sits **under the Players tab**, which stays lit while it's open.

<img src="img/player-stats.png" width="260" alt="Player page for Deniz: a back button reading Leaderboard, a large avatar, the name as the title, three stat cards reading 7 Wins, 16 Games and 44% Win Rate, then Victories: a grid of round red crown medals, three per row, each with its date and a small group of avatars of who else played"> <img src="img/player-stats-no-victories.png" width="260" alt="Player page for Zeynep with 0 Wins, 6 Games and 0% Win Rate, and an empty Victories box reading No victories yet">

### Decisions

- **A full page**, not a drawer, so each Player has one home with its own link. Later tickets add to it: Head-to-Head (#4), Invite (#5) and Roles (#9).
- **Opened from** a Leaderboard row or a Players row.
- **Back button** at the top: a ghost `Button` with `ChevronLeft`, named after where you came from ("‹ Leaderboard" or "‹ Players").
- **Header**, centred: an 80 px Player avatar, the **full name** as the page's `h1`, and the `secondary` "Guest" `Badge` under it for a Guest.
- **[Stat figures](README.md#p5--stat-figures)**: three cards in a row, **Wins**, **Games** and **Win Rate**.
- **Victories**: the Games this Player won, shown as earned badges. They sit in a grid of **three per row with no card borders**. Each is a [Victory medal](README.md#p6--victory-medal): a round crown medal, the date, and a small `AvatarGroup` of the other Players in that Game.
- **No Victories**: the empty state with a `Crown` icon, "No victories yet" and "{full name}'s first win will show up here.", with no action.

### Small details (decided, not asked)

- Victories are newest first (by date, then the one recorded last), and all load at once.
- Dates use the Games wording ("Today", "Yesterday", "Sun 6 Dec", with the year only for a past year).
- The other Players under a medal are in the Games card's order (Final Score, then name). Screen readers hear "Also played: …".
- A Player with no Games (reachable from the Players tab) shows **0 · 0 · –**: Win Rate is "–" when there are no Games.
- Tapping a medal does nothing yet. Opening a Game arrives with editing in #7. _Since #7: a medal opens that [Game page](7-correcting-games.md#game-page)._
- A Player id from another Group, or one that doesn't exist, shows the 404 page.
- The section heading "Victories" is an `h2` (`text-lg font-semibold`).

### Components

shadcn `Button` (`variant="ghost"`), `Avatar`, `AvatarGroup`, `Badge`, `Card`; lucide `ChevronLeft`, `Crown`.

### Beyond the ticket

Victories go further than #3's acceptance criteria, which ask only for wins, Games played and Win Rate. The product owner asked for them while designing. They need one more read: the Games a Player won, each with its other Players, scoped to the Group like every other stat. Raise it in the PR as an agreed addition.

## Players rows

<img src="img/players-tab.png" width="260" alt="Players tab: the same list of Players as before, now with a chevron on the right of each row">

- **Every row on the Players tab now opens that Player's page**, and gets a muted `ChevronRight` on the right (the Player row's trailing slot). This replaces #6's "tapping a row does nothing yet".
- Everything else on the Players screen stays as #6 agreed.

## Shared patterns this ticket sets

- **Stat figures** (P5): a three-column grid of shadcn `Card`s, `gap-3`. Each card holds a big number (`text-3xl font-semibold tabular-nums`) over a muted `text-sm` label, centred. Used for Wins · Games · Win Rate, and for any later set of figures (e.g. Head-to-Head's wins · losses · draws).
- **Victory medal** (P6): a 64 px round medal (`bg-primary/10`, `ring-2 ring-primary`) holding a lucide `Crown` (`text-primary`, `fill-primary/15`), the date under it (`text-sm font-medium`), then an `AvatarGroup` of 24 px Player avatars.
- **Player page** (P7): one page per Player under the Players tab, reached from the Leaderboard and Players. Later tickets add a Player's actions and stats here instead of in menus on the lists.
