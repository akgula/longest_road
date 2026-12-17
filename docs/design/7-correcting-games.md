# #7 Correcting Games

Screens for ticket #7. Vocabulary follows `GLOSSARY.md`; everything sits inside the agreed [frame](README.md).

| Screen                                      | Status |
| ------------------------------------------- | ------ |
| [Game page](#game-page)                     | Agreed |
| [Edit Game](#edit-game)                     | Agreed |
| [Delete confirmation](#delete-confirmation) | Agreed |

The screenshots were taken from a throwaway prototype with fake data and no Profile pictures, so every Member shows their initials. Its fake dates are relative to the day it ran.

## Game page

Every Game gets its own page. This is where an **Admin** corrects a Game, and anyone can see a Game's Final Scores. (Prototype entry A, "Game page", with layout 1, "Winner hero".)

<img src="img/game-page.png" width="260" alt="Game page seen by an Admin: a back button reading Games, a red crown above Cem's large avatar ringed in red, the title Cem won, Wednesday 16 December under it, then Players with Final Score on the right: Cem tinted with a trophy and 10, Ahmet 8, Deniz 7, the Guest Mert 5; then a full-width outline Edit Game button with a pencil and a red ghost Delete Game button with a bin icon"> <img src="img/game-page-member.png" width="260" alt="Game page seen by a Member who isn't an Admin, for a Game with no Final Scores: Mert won, Wednesday 2 December, and a Players list with Mert first with a trophy and no score column, then Ahmet, Cem, Deniz and Elif; no Edit or Delete buttons">

### Decisions

- **It opens from every place a Game is shown**:
  - a card on the Games tab (this replaces #6's "tapping a card does nothing yet");
  - a [Victory medal](README.md#p6--victory-medal) on a Player page (this replaces #3's "tapping a medal does nothing yet");
  - the [Spotlight Game card](README.md#p10--spotlight-game-card) on Head-to-Head.
- **The back button is named after where you came from**, like the Player page: "‹ Games", "‹ {Player name}", "‹ Head-to-Head". The bottom bar keeps the tab you came from lit.
- **Winner hero** at the top, laid out like the [Player page](README.md#p7--player-page): a red lucide `Crown` over the Winner's 80 px avatar (`ring-2 ring-primary`), **"{Winner} won"** as the `h1`, and the full date under it in muted text.
- **Players**: a bordered list of [Player rows](README.md#p4--player-row-player-picker-and-player-order), the Winner first (tinted `bg-primary/5`, bold name, a red `Trophy` on the right), then the others in the Games card's order (Final Score, then name). Each row shows the Player's **Final Score** on the right under a muted "Final Score" column label, or "–" when they have none.
- **Admins** (which includes the Owner) see two buttons under the list: a full-width outline **Edit Game** (lucide `Pencil`, `h-11`), opening [Edit Game](#edit-game), and under it a full-width ghost **Delete Game** in `text-primary` (lucide `Trash2`, `h-11`), opening the [delete confirmation](#delete-confirmation).
- **Members who aren't Admins** see the same page without the buttons.

### Small details (decided, not asked)

- The full date is "Wednesday 16 December"; the year is added only for a past year ("Sunday 29 December 2025"). The Games wording ("Yesterday") isn't used here, because a title-like line reads better as a date.
- When **no Player in the Game has a Final Score**, the "Final Score" label and the "–"s are hidden, and only the Winner's trophy stays on the right.
- The Game page's address is `/groups/[groupId]/games/[gameId]`, with `?from=` like the Player page's, so a reload keeps the back button. The Games tab stays lit when no `from` is given.
- A Game that doesn't exist or was deleted shows the app's 404 page.

### Components

shadcn `Button`, `Avatar`, `Badge`; lucide `ChevronLeft`, `Crown`, `Trophy`, `Pencil`, `Trash2`.

## Edit Game

Admins only. The [Record Game](6-guests-and-games.md#record-game) form, filled in with the Game.

<img src="img/edit-game.png" width="260" alt="Edit Game on a phone: a back button reading Game, the title Edit Game, the Date button showing Yesterday, Who played? with 4 of 2–6 and Ahmet, Cem, Deniz and Mert ticked, the start of Who won?, and a disabled red button pinned above the bottom bar reading Nothing changed yet.">

### Decisions

- **The same form as Record Game**, with the same rules and the same pinned button that says what's missing. It starts filled in with the Game's date, Players (in their Game order), Winner and Final Scores.
- A **"‹ Game"** back button above the title **Edit Game**.
- The pinned button reads **Save changes**. Until something differs from the saved Game, it is disabled and reads **"Nothing changed yet."** The rules from Record Game still apply first, including "The Winner needs the top Final Score." when another Player's Final Score is the same as or higher than the Winner's.
- Saving returns to the Game page with a **"Game updated"** toast. The history, Leaderboard, Win Rates and Head-to-Head all show the change straight away.
- There is **no Delete button on this form**. Delete lives on the Game page only.

### Small details (decided, not asked)

- Admins get the **＋ Add Guest** row here too, like on Record Game; a Guest added from here is ticked straight away.
- The date can be changed to any day up to today, like recording. Changing it can move the Game in the history; Games on the same date keep their recorded order.
- If saving fails, a toast says "Couldn't save the Game. Try again." and the form keeps what was entered.
- The address is `/groups/[groupId]/games/[gameId]/edit`. A Member who isn't an Admin who opens it gets the 404 page, and the server refuses the edit anyway.

### Components

As Record Game: shadcn `Button`, `Calendar`, `Popover`, `Input`, `Label`, `Avatar`, `Badge`, `Drawer`, `Sonner`; lucide `ChevronLeft`, `CalendarIcon`, `Check`, `Trophy`, `UserPlus`.

## Delete confirmation

Opened by **Delete Game** on the Game page. (Prototype confirm option "Centred dialog".)

<img src="img/delete-game.png" width="260" alt="A centred dialog over the dimmed Game page: the title Delete this Game?, the line It comes off the history, the Leaderboard and Head-to-Head for everyone in the Group. This can't be undone., a bordered box with Cem's avatar ringed in red under a small crown next to the overlapping avatars of Ahmet, Deniz and Mert, then a full-width red Delete Game button and an outline Cancel button">

### Decisions

- A centred shadcn **`AlertDialog`**, on phones and desktop. See [Confirmation dialog](#shared-patterns-this-ticket-sets).
- Title **"Delete this Game?"**, and the line "It comes off the history, the Leaderboard and Head-to-Head for everyone in the Group. This can't be undone."
- **A mini Game card** shows which Game it is, with no text: a bordered box with the Winner's avatar (40 px, `ring-2 ring-primary`) under a small red `Crown`, then the other Players as an `AvatarGroup` of the same size, centred.
- A full-width primary **Delete Game** and an outline **Cancel** under it.
- Deleting returns to **where the Game was opened from** (Games, the Player page or Head-to-Head) with a **"Game deleted"** toast. The stats there already leave the Game out.

### Small details (decided, not asked)

- **Delete Game uses the primary brick red**, not shadcn's `destructive` red. The prototype first used `destructive`, which was a second, brighter red next to the accent; the look allows one accent, and the dialog's words already say what will happen.
- While deleting, the button reads "Deleting…" and is disabled. If it fails, the dialog stays open and a toast says "Couldn't delete the Game. Try again."
- Cancel, tapping outside and Escape all close the dialog without deleting.
- There is no undo.

### Components

shadcn `AlertDialog` (added by this ticket), `Avatar`, `AvatarGroup`, `Button`, `Sonner`; lucide `Crown`.

## Shared patterns this ticket sets

- **Game page** (P12): every Game opens on one page, from the Games tab, a Victory medal or the Head-to-Head Spotlight Game card, with a back button named after where you came from. A Winner hero (crown, large avatar, "{Winner} won", the full date), then the Players with Final Scores, then the Admin-only Edit Game and Delete Game. Later tickets add to this page rather than adding menus to Game cards.
- **Confirmation dialog** (P13): any action that can't be undone asks first in a centred shadcn `AlertDialog`. It has a question as the title ("Delete this Game?"), one line saying what will happen, an optional small picture of the thing affected (here the mini Game card), and a full-width primary button named after the action, with an outline **Cancel** under it. The action button uses the primary colour, not `destructive`. Build it as its own component in `src/components/app/`.
- **Mini Game card**: the Winner's avatar under a small crown, then the other Players' avatars at the same size, with no text. Used in the confirmation dialog.
