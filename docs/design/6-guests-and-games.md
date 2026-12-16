# #6 Guests and recording Games

Screens for ticket #6. Vocabulary follows `GLOSSARY.md`; everything sits inside the agreed [frame](README.md).

| Screen                              | Status             |
| ----------------------------------- | ------------------ |
| [Games](#games)                     | Agreed and built   |
| Record Game (with inline add Guest) | _not designed yet_ |
| Players (Admins add Guests here)    | _not designed yet_ |

## Games

The Group's history and home tab.

<img src="img/games.png" width="260" alt="Games screen on a phone: a list of cards, each with the Winner's large avatar under a red crown and their name, the other Players as an overlapping avatar group, and the date in the top right">

### Decisions

- **One card per Game**, newest first, in a single list with **no date headings**.
- **The Winner stands apart** on the left of the card: a red lucide `Crown` above a larger avatar (56 px, ringed in `ring-primary`), with the Winner's name underneath. Only the Winner's name is shown.
- **The other Players** are a shadcn `AvatarGroup` (40 px avatars) to the right of the Winner, **without names**. Screen readers hear "Also played: …".
- **No Final Scores** on the card. They are recorded and stored, but not shown here.
- **The date** sits top-right of the card in muted text.
- **Empty state**: a dashed box with a dice icon, "No Games yet", "Record tonight's Game and it shows up here, with every Game after it.", and a primary **Record Game** button (the bottom bar's ＋ also still works).

### Small details (decided, not asked)

- Date wording: "Today", "Yesterday", otherwise "Sun 13 Dec"; the year is added only for a past year ("Sun 29 Dec 2025"). "Today" is the viewer's local day.
- Several Games on one date: the one recorded last is on top.
- The other Players in the group are ordered by Final Score, then name, so the order carries meaning without showing scores.
- Members show their Profile picture; a Guest has no picture, so their avatar is their initials in a dashed circle. This is provisional until the Player row is designed with the Players screen.
- The whole history loads at once; paging can come when a Group needs it.
- Tapping a card does nothing yet. Opening a Game arrives with editing in #7.

### Components

shadcn `Card`, `Avatar` + `AvatarImage` + `AvatarFallback`, `AvatarGroup`, `Button`; lucide `Crown` and `Dices`.

## Shared patterns this ticket sets

- **Player avatar** (`src/components/app/player-avatar.tsx`): a Member's Profile picture, or initials; a Guest's initials in a dashed circle. Reused anywhere a Player is shown.
- **Empty state** (`src/components/app/empty-state.tsx`): dashed box, muted round icon, title, one line of text, optional action.
- Still to design with Record Game and Players: the Player row (avatar, name, Guest badge) and the Player picker.
