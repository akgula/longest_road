# #6 Guests and recording Games

Screens for ticket #6. Vocabulary follows `GLOSSARY.md`; everything sits inside the agreed [frame](README.md).

| Screen                      | Status           |
| --------------------------- | ---------------- |
| [Games](#games)             | Agreed and built |
| [Record Game](#record-game) | Agreed and built |
| [Add Guest](#add-guest)     | Agreed and built |
| [Players](#players)         | Agreed and built |

## Games

The Group's history and home tab.

<img src="img/games.png" width="260" alt="Games screen on a phone: a list of cards, each with the Winner's large avatar under a red crown and their name, the other Players as an overlapping avatar group, and the date in the top right">

### Decisions

- **One card per Game**, newest first, in a single list with **no date headings**.
- **The Winner stands apart** on the left of the card: a red lucide `Crown` above a larger avatar (56 px, ringed in `ring-primary`), with the Winner's name underneath. Only the Winner's name is shown.
- **The other Players** are a shadcn `AvatarGroup` (40 px avatars) to the right of the Winner, **without names**. Screen readers hear "Also played: …".
- **No Final Scores** on the card. They are recorded and stored, but not shown here.
- **The date** is in muted text at the card's right edge, directly above the other Players' avatars and in the same column, so a six-Player Game keeps every avatar at full size without pushing the date aside. The avatars are right-aligned under it, so any spare room falls in the middle, between the Winner and the rest (both changed in #4).
- **Empty state**: a dashed box with a dice icon, "No Games yet", "Record tonight's Game and it shows up here, with every Game after it.", and a primary **Record Game** button (the bottom bar's ＋ also still works).

### Small details (decided, not asked)

- Date wording: "Today", "Yesterday", otherwise "Sun 13 Dec"; the year is added only for a past year ("Sun 29 Dec 2025"). "Today" is the viewer's local day. Recording sends the browser's time zone, and the server rejects any date after today in that zone.
- Several Games on one date: the one recorded last is on top.
- The other Players in the group are ordered by Final Score, then name, so the order carries meaning without showing scores.
- Members show their Profile picture; a Guest has no picture, so their avatar is their initials in a dashed circle, tinted in a soft colour (see [P3](README.md#p3--player-avatar-and-empty-state), changed in #4).
- The whole history loads at once; paging can come when a Group needs it.
- Tapping a card does nothing yet. Opening a Game arrives with editing in #7. _Since #7: a card opens that [Game page](7-correcting-games.md#game-page)._

### Components

shadcn `Card`, `Avatar` + `AvatarImage` + `AvatarFallback`, `AvatarGroup`, `Button`; lucide `Crown` and `Dices`.

## Record Game

The form a Member fills in at the table, opened by ＋ on every screen.

<img src="img/record-game.png" width="260" alt="Record Game on a phone: a Date button showing Today, then Who played? with a checklist of Players, four of them ticked, an Add Guest row at the bottom, and a red Save Game button pinned above the bottom bar"> <img src="img/record-game-winner.png" width="260" alt="Record Game scrolled down to Who won?: each picked Player has a trophy on the left, Cem's is red and his row is highlighted, and a small score box on the right"> <img src="img/record-game-date.png" width="260" alt="Record Game with the date calendar open, as wide as the Date button, today selected and future days greyed out">

### Decisions

- **One scrolling form**, not steps: Date, then **Who played?**, then **Who won?**, then Save.
- **Date** is shadcn's Date Picker: an outline `Button` with a calendar icon showing the date in the Games wording ("Today", "Yesterday", "Sun 13 Dec"), opening a `Calendar` in a `Popover`. It starts on today. Future days are greyed out and can't be picked. **On phones the calendar is as wide as the Date button.**
- **Who played?** is the [Player picker](#player-picker) with a "4 of 2–6" counter beside the heading. Admins get an **＋ Add Guest** row at the end of the list, which opens [Add Guest](#add-guest).
- **Who won?** appears once a Player is picked. It has one row per picked Player: a trophy to tap for the Winner (the row is highlighted and the name turns bold), the Player's [Player row](#player-row) (so Guests keep their badge), and an optional **Final Score** box that opens the numeric keypad.
- **Save Game** is pinned above the bottom bar. While the form isn't ready, the button is disabled and **its own text says what's missing** ("Pick at least 2 Players.", "Tap the Winner's trophy.", "Final Scores go up to 15.", "The Winner needs the top Final Score."), so the bar never changes height and nothing on the page jumps.
- Saving shows a "Game recorded" toast and opens the Games tab, with the new Game on top.

### Small details (decided, not asked)

- The calendar's days are at least 44 px. Weeks start on Monday. The calendar opens on the chosen date's month, and picking a day closes it. On desktop the calendar keeps its natural width, lined up with the button's left edge.
- Once 6 Players are picked, the rest of the list is dimmed and can't be tapped until one is unticked.
- Who won? lists the Players in the order they were picked. Tapping anywhere on the row also picks the Winner. Unticking the Winner in Who played? clears the Winner.
- Final Scores are whole numbers from 0 to 15, with "–" shown when empty. An empty box means no score for that Player. The box takes two digits; a score over 15 keeps Save disabled with the text "Final Scores go up to 15."
- If saving fails, a toast says "Couldn't save the Game. Try again." and the form keeps what was entered.
- Members who aren't Admins don't see the Add Guest row. Asking an Admin is the way to get a newcomer added.

### Components

shadcn `Button`, `Calendar`, `Popover`, `Input` (`inputMode="numeric"`), `Label`, `Avatar`, `Badge`, `Drawer`, `Sonner`; lucide `CalendarIcon`, `Check`, `Trophy`, `UserPlus`.

## Add Guest

A small bottom drawer, opened from the Add Guest row on Record Game and the Add Guest button on Players. Admins only.

<img src="img/add-guest.png" width="260" alt="Add Guest drawer: the title Add Guest, the line A friend without an account. You can invite them later., a Name field, a red Add Guest button and Cancel">

### Decisions

- The same layout as New Group and Rename Group (P2): title **Add Guest**, the line "A friend without an account. You can invite them later.", a **Name** field, a primary **Add Guest** button and a ghost **Cancel**.
- A "{name} added" toast confirms.
- **From Record Game, the new Guest is added and ticked straight away**, and the form keeps everything already entered. Adding a Guest never saves the Game.

### Small details (decided, not asked)

- Name: required (trimmed; empty shows "Give the Guest a name."), at most 40 characters, duplicates allowed.
- If the 6th Player is already picked, the new Guest is added to the list but not ticked.
- If adding fails, the drawer stays open with "Couldn't add the Guest. Try again." under the field.

## Players

The Group's Members and Guests.

<img src="img/players.png" width="260" alt="Players on a phone: the title with an outline Add Guest button, then a list of Players with avatars, Members first and the Guest Mert at the bottom with a Guest badge">

### Decisions

- **One list** of [Player rows](#player-row), **Members first, then Guests**, each part A–Z. The Guest badge already shows who's a Guest, so there are no section headings.
- Admins get an outline **Add Guest** button next to the title, opening [Add Guest](#add-guest).
- **Empty state** when you're the only Player: "Just you so far". Admins read "Add the friends you play with as Guests. Just a name is enough to record their Games." Other Members read "An Admin adds the friends you play with as Guests."

### Small details (decided, not asked)

- Tapping a row does nothing yet. Invites (#5) and Roles (#9) add actions to it. _Since #3: a row opens that Player's [Player page](3-leaderboard-and-player-stats.md#players-rows), where those actions will go._
- The Owner and Admins aren't marked yet; Roles (#9) decides how.

### Components

shadcn `Button` (`variant="outline"`), `Avatar`, `Badge`, `Drawer`, `Sonner`; lucide `UserPlus`.

## Shared patterns this ticket sets

- **Player avatar** (`src/components/app/player-avatar.tsx`): a Member's Profile picture, or initials; a Guest's initials in a dashed circle. Reused anywhere a Player is shown.
- **Empty state** (`src/components/app/empty-state.tsx`): dashed box, muted round icon, title, one line of text, optional action.
- **Player row** (`src/components/app/player-row.tsx`): at least 48 px tall, the Player avatar, the name (truncated with "…"), and for a Guest a `secondary` shadcn `Badge` "Guest". An optional trailing slot on the right holds a control (e.g. the picker's tick).
- **Player picker** (`src/components/app/player-picker.tsx`): a bordered list of Player rows, each a whole-row checkbox with a round tick on the right (filled in `bg-primary` when ticked, the row tinted `bg-primary/5`). A maximum dims the rest once reached. An optional last row holds an action, such as Add Guest.
- **Player order**: Members first, then Guests, each A–Z. Used by Players and the picker.
