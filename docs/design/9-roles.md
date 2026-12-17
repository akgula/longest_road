# #9 Roles

Screens for ticket #9. Vocabulary follows `GLOSSARY.md`; everything sits inside the agreed [frame](README.md).

| Screen                                   | Status |
| ---------------------------------------- | ------ |
| [Roles on the Players tab](#players-tab) | Agreed |
| [Change a role](#change-a-role)          | Agreed |
| [Role confirmation](#role-confirmation)  | Agreed |

The screenshots were taken from a throwaway prototype with fake data and no Profile pictures, so every Member shows their initials. In them, Ahmet is the Owner, Deniz is an Admin, and Burak, Cem and Elif are Members. The prototype's top bar and Victory medals are simplified; the real ones are unchanged.

## Players tab

<img src="img/roles-players.png" width="260" alt="Players tab seen by the Owner: Ahmet Akgül with an outline Owner badge, Deniz Yılmaz with an outline Admin badge, Burak, Cem and Elif with no badge, and the Guests Mert and Zeynep with their Guest badges; every row ends in a chevron">

### Decisions

- **Each row shows the Player's role** when it isn't the default: an outline `Badge` reading **"Owner"** or **"Admin"**, in muted text, on the right of the row just before the chevron (inside the Player row's trailing slot). Members have no badge. Guests keep their "Guest" badge next to the name, as before.
- **Everyone sees the badges**, not only the Owner, so every Member knows who to ask to fix a Game or add a Guest.
- **The list has no role controls.** Tapping a row still opens the Player page, which is where the Owner changes roles (see [Change a role](#change-a-role)). The order stays [P4's Player order](README.md#p4--player-row-player-picker-and-player-order) (Members first, then Guests, each A–Z), not grouped by role.

## Change a role

The **Owner** changes a Member's role from that Member's [Player page](3-leaderboard-and-player-stats.md#player-page), as [P7](README.md#p7--player-page) planned. (Prototype variant A, "Button on Player page", over a drawer of switches on the Players tab (B) and a role menu on each row (C).)

<img src="img/roles-make-admin.png" width="260" alt="Cem Kaya's Player page seen by the Owner: back button to Players, Cem's avatar and name with no badge, three stat cards (14 Wins, 31 Games, 45% Win Rate), a full-width outline Head-to-Head with you button, then a full-width outline Make Admin button with a shield-plus icon, then Victories"> <img src="img/roles-player-page-member.png" width="260" alt="Deniz Yılmaz's Player page seen by a Member who isn't the Owner: an outline Admin badge under the name, the stat cards and Head-to-Head with you, and no role button">

### Decisions

- **Role badge on the Player page**: under the name, where a Guest's "Guest" badge sits, the same outline **"Owner"** or **"Admin"** `Badge` as on the Players tab. Shown to everyone; Members have none.
- **Role button**, **only for the Owner**, on the page of any **Member or Admin other than the Owner**: a full-width outline `Button` (`h-11`) under "Head-to-Head with you" and above Victories:
  - on a Member's page, **Make Admin** (lucide `ShieldPlus`);
  - on an Admin's page, **Remove Admin** (lucide `ShieldMinus`).
- **Nobody else sees it.** Admins who aren't the Owner and Members see the page with the badge and no button (second screenshot).
- **The Owner's own page has no role button**: the Owner is always an Admin and can never be demoted.
- **Guests have no role button.** A Guest becomes a Member by accepting an Invite, and can be made an Admin after that. A Guest's page keeps #5's "Invite {Guest}" button in the same place, so the two never appear together.
- Tapping the button opens the [role confirmation](#role-confirmation).

## Role confirmation

<img src="img/roles-make-admin-dialog.png" width="260" alt="Make Cem an Admin? dialog: Cem will be able to add Guests, send Invites, edit and delete Games, and share the Leaderboard. A bordered row with Cem Kaya's avatar and name, then a red Make Admin button over Cancel"> <img src="img/roles-remove-admin-dialog.png" width="260" alt="Remove Deniz as Admin? dialog: Deniz will still record Games, but won't be able to add Guests, send Invites, edit and delete Games, and share the Leaderboard. A bordered row with Deniz Yılmaz, then a red Remove Admin button over Cancel">

### Decisions

- **Changing a role asks first, both ways**, in the shared [Confirmation dialog](README.md#p13--confirmation-dialog). A role change can be undone, so this extends P13: actions that change **who holds power in the Group** ask too. The dialog is the one place that says what an Admin can do, and making someone an Admin lets them edit and delete Games at once.
- **Make Admin**: title "**Make {first name} an Admin?**", the line "{first name} will be able to add Guests, send Invites, edit and delete Games, and share the Leaderboard.", the Player's [Player row](README.md#p4--player-row-player-picker-and-player-order) in a bordered box as the picture, then a primary **Make Admin** button over an outline **Cancel**.
- **Remove Admin**: title "**Remove {first name} as Admin?**", the line "{first name} will still record Games, but won't be able to add Guests, send Invites, edit and delete Games, and share the Leaderboard.", the same Player row, then a primary **Remove Admin** over **Cancel**.
- On success the dialog closes, the page updates in place (badge and button swap), and a `Sonner` toast says "**{first name} is now an Admin**" or "**{first name} is no longer an Admin**".

### Small details (decided, not asked)

- **First name** is the first word of the Player's name, as in the Leaderboard's short name.
- While saving, the action button reads "Saving…" and both buttons are disabled; the dialog can't be dismissed (as P13's dialog already does).
- If saving fails, the dialog closes and a toast says "Couldn't change the role. Try again." The page stays as it was.
- **A new role takes effect at once**: a promoted Admin gets Admin actions on their next page load, and a demoted one loses them. If a demoted Admin acts from a page loaded before the change (e.g. Edit Game), the server refuses it, as it does for any Member who isn't an Admin.
- The Players tab and the Player page show the new badge as soon as they're next loaded; the Owner's own view updates straight away.
- Desktop (≥ `md`) is the same: the button stays full width in the page's column, and the dialog is centred.

### Components

shadcn `Button` (`variant="outline"`), `Badge` (`variant="outline"`), `AlertDialog` (through the shared Confirmation dialog), `Sonner`; lucide `ShieldPlus`, `ShieldMinus`. No new shadcn components.

## Shared patterns this ticket sets

- **Role badge** (P15): an outline `Badge` in muted text reading "Owner" or "Admin" (none for a Member). Shown on the Players tab's rows (in the trailing slot, before the chevron) and under the name on the Player page. **It is not part of the shared Player row (P4)**: other screens that use the Player row (Record Game, Game page, Head-to-Head, dialogs) don't show roles.
- **Confirmation dialog** (P13): now also used for changes to who holds power, not only for things that can't be undone.
- **Player page** (P7): the Owner-only Make Admin / Remove Admin button is added, as #3 planned.
