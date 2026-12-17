# Longest Road: agreed designs

The designs the product owner has agreed for Longest Road. Build UI to these. If something here turns out wrong or impossible while building, raise it in the PR instead of improvising.

Vocabulary follows `GLOSSARY.md`. Components are official shadcn/ui (ui.shadcn.com, `base-nova` style on Base UI, in `src/components/ui/`) unless a section says otherwise. Add missing ones with `pnpm dlx shadcn@latest add <name>`, and don't overwrite existing ones.

## How design works in this project

Design ticket #11 agreed only the **frame** every screen sits in: the [look](#look), the [app shell](#p1--app-shell-and-navigation) and the [Group switcher](#p2--group-switcher). Every other screen is designed **inside its own ticket, before any UI code is written**:

1. **Prototype.** The agent builds a throwaway prototype of the ticket's screens with fake data, inside the agreed frame, and runs it so the product owner can open it on their phone (e.g. `pnpm next dev -H 0.0.0.0` on the local network). Keep it in its own route folder (e.g. `src/app/prototype/`), apart from real app code.
2. **Agree.** The agent proposes and asks the product owner **one question at a time**, with a recommended answer, about anything that changes what people see or how the app behaves. It decides small details itself (limits, wording, validation) and lists them. Nothing is built until the product owner agrees.
3. **Flag shared pieces.** When something being designed will be reused by other tickets (e.g. a Player row or a Player picker), the agent says so explicitly, so the product owner knows they are setting a shared pattern.
4. **Record.** The agent adds the agreed design to this folder: a section per screen in `docs/design/<ticket>-<slug>.md` (decisions, shadcn components, states, phone screenshots in `docs/design/img/`), any new shared pattern under [Shared patterns](#shared-patterns) below, and a link in [Screens](#screens).
5. **Build.** The agent deletes the prototype and builds the real screens to the recorded design. A deviation found while building is raised in the PR.

So UI tickets can't run unattended: each one starts with a session with the product owner.

## Look

- **Light theme only.** shadcn's neutral palette, with one accent.
- **Accent: dark brick red**, `--primary: oklch(0.44 0.15 28)` in `src/styles/globals.css` (already set). It is used for the ＋ Record Game button, the active tab and primary buttons. Don't introduce other accent colours. The one exception is the soft [Guest avatar colours](#p3--player-avatar-and-empty-state), which tell Guests apart and never mark anything as active or important.
- **Font: Geist** (`next/font`), shadcn's default radius and spacing.
- **Mobile first**: designed for a phone held one-handed at the table. Single column, touch targets at least 44 px (`h-11`), nothing hover-only. It scales up to desktop.

## Shared patterns

### P1 · App shell and navigation

Used by: every signed-in screen.

<img src="img/shell.png" width="260" alt="App shell on a phone: Group switcher top left, avatar top right, bottom bar with Games, Leaderboard, a red plus button, Head-to-Head and Players">

- **You are always inside a Group.** There are no screens "outside a Group", and the bottom bar is always shown when signed in.
- **Top bar** (sticky, `border-b`): the [Group switcher](#p2--group-switcher) on the left, the **account menu** on the right, nothing else. The account menu is the person's avatar. It opens a shadcn `DropdownMenu` laid out like the user menu in shadcn's dashboard-01 example: the avatar, name and email at the top, then **Manage account** (opens Clerk's profile), then **Sign out**. There is no settings page or gear icon. Admin-only actions (e.g. sharing the Public Stats Page link, managing roles) live on the screens they affect.
- **Bottom bar** (fixed, `border-t`, safe-area padding), in this order: `Games · Leaderboard · (＋) · Head-to-Head · Players`.
  - Each tab is a lucide icon with a short label under it: `List`, `Trophy`, `Swords`, `Users`. The active tab is in `text-primary` with a bolder stroke, and the others are muted.
  - **＋ Record Game** is a round primary `Button` in the centre, on every screen.
  - **Games is the Group's home**: opening the app or signing in lands on the Games tab of the Group last visited.
  - Head-to-Head is its own tab. If stats beyond v1 are ever added, this tab is where they would go, and it could be renamed then.
- **Toasts** (`Sonner`) appear at the bottom centre, just above the bottom bar on phones.
- **Not an official shadcn component**: shadcn has no bottom navigation. It is composed from `Button` (`variant="ghost"` for tabs, `variant="default"` for ＋) rendering Next `Link`s in a fixed `<nav>`. Don't add a third-party bottom-navigation component (e.g. shadcn.io's, which is built on Ark UI).
- **Desktop (≥ `md`)**: the bottom bar is hidden. Its four tabs move into the top bar as ghost `Button`s after the Group switcher, and ＋ becomes a "Record Game" button on the right before the account menu. Content stays a centred column (`max-w-2xl`).
- **Each screen** starts with its title as an `h1` (`text-2xl font-semibold`), under the top bar.
- **A screen outside the viewer's Groups** (the [Public Stats Page](8-public-stats-page.md#public-stats-page) of another Group, opened while signed in) keeps the frame, with the viewer's own Group in the switcher and **no tab lit** (added by #8).

### P2 · Group switcher

Used by: every screen (top bar, left).

<img src="img/group-switcher.png" width="260" alt="Group switcher drawer listing Your Groups with a check on the current one, a pencil icon to rename it, and a New Group button"> <img src="img/rename-group.png" width="260" alt="Rename Group drawer with a Name field, a red Save button and Cancel">

- **Trigger**: the current Group's name with a `ChevronsUpDown` icon, as a ghost `Button`. Long names truncate with "…".
- Tapping it opens a bottom **`Drawer`** titled "Your Groups", on desktop too. It has one row per Group (✓ on the current one, tap to switch) and a full-width outline **＋ New Group** button at the bottom.
- For **Admins** (which includes the Owner), the current Group's row has a ✏️ icon button that opens **Rename Group**. Members who aren't Admins don't see it.
- **New Group** and **Rename Group** open the same small bottom `Drawer`: a `Label` + `Input` "Name", a primary submit button ("Create Group" / "Save") and a ghost "Cancel". On success a `Sonner` toast confirms, and a new Group opens straight away on its (empty) Games tab.
- **Group name**: required (trimmed; an empty name shows "Give the Group a name." under the field), at most 40 characters (the `Input` stops at the limit), duplicates allowed.

### Behaviour that goes with the frame

These came out of designing the frame. They are user stories 2a and 6a in spec #1, built by #12 unless noted.

- The first time a person signs in, they get a **default Group named "Sunday Catan"** and are its Owner. Invitees get one too, with no special case.
- **Accepting an Invite** lands the person on the Group they just joined (built by #5).
- An **Admin** (which includes the Owner) can **rename** a Group.

### P3 · Player avatar and empty state

Set by #6, see [6-guests-and-games.md](6-guests-and-games.md#shared-patterns-this-ticket-sets).

- **Player avatar**: shadcn `Avatar` with the Member's Profile picture, falling back to initials. A Guest, who has no picture, gets initials in a dashed circle tinted in one of eight soft colours, chosen from their id so it never changes (added by #4, see [4-head-to-head.md](4-head-to-head.md#shared-patterns-this-ticket-sets)).
- **Empty state**: a dashed box with a muted round icon, a short title, one line of text and an optional primary action.

### P4 · Player row, Player picker and Player order

Set by #6, see [6-guests-and-games.md](6-guests-and-games.md#shared-patterns-this-ticket-sets).

- **Player row**: avatar, name, and a "Guest" `Badge` for Guests, at least 48 px tall, with an optional control on the right.
- **Player picker**: a bordered list of Player rows you tick (round tick on the right, ticked rows tinted), with an optional maximum and an optional last row for an action such as Add Guest.
- **Player order**: Members first, then Guests, each A–Z.

### P5 · Stat figures

Set by #3, see [3-leaderboard-and-player-stats.md](3-leaderboard-and-player-stats.md#shared-patterns-this-ticket-sets).

- A row of three shadcn `Card`s, each a big number over a short muted label, e.g. **Wins · Games · Win Rate**. Use it for any small set of figures about a Player.

### P6 · Victory medal

Set by #3, see [3-leaderboard-and-player-stats.md](3-leaderboard-and-player-stats.md#shared-patterns-this-ticket-sets).

- A won Game shown as an earned badge: a round crown medal in the primary colour, the date under it, and a small `AvatarGroup` of who else played. Laid out three per row with no card borders.
- Tapping a medal opens the [Game page](#p12--game-page) (added by #7).

### P7 · Player page

Set by #3, see [3-leaderboard-and-player-stats.md](3-leaderboard-and-player-stats.md#player-page).

- **Every Player has one page**, under the Players tab (which stays lit), opened from Leaderboard rows and Players rows. It has a back button named after where you came from, the avatar, the full name and the Guest badge, the [Stat figures](#p5--stat-figures) and the Player's Victories.
- **Later tickets add to this page** rather than adding menus to the lists: Head-to-Head (#4), Invite a Guest (#5), Roles (#9).
- #5 adds an Admin-only full-width outline **Invite {Guest}** button on a Guest's page, under Head-to-Head with you. See [5-invites-and-claims.md](5-invites-and-claims.md#invite-a-guest).
- #4 adds a full-width outline **Head-to-Head with you** button between the Stat figures and Victories, hidden on your own page. See [4-head-to-head.md](4-head-to-head.md#player-page-head-to-head-with-you).
- #9 adds the [Role badge](#p15--role-badge) under the name, and an Owner-only full-width outline **Make Admin** / **Remove Admin** button under Head-to-Head with you, on the page of any Member or Admin other than the Owner. See [9-roles.md](9-roles.md#change-a-role).

### P8 · Avatar strip

Set by #4, see [4-head-to-head.md](4-head-to-head.md#shared-patterns-this-ticket-sets).

- A single-pick Player chooser: every Player as a 48 px avatar with the short name under it, in one row that scrolls sideways inside a shadcn `ScrollArea`. The picked one is ringed in primary, and a Player who can't be picked is faded and disabled.

### P9 · Form strip

Set by #4, see [4-head-to-head.md](4-head-to-head.md#shared-patterns-this-ticket-sets).

- A Player's run of results as round W / L / D dots, oldest to newest, in a sideways `ScrollArea` that opens at the newest end, with month labels. Outcome colours: a win is `bg-primary`, a loss is `bg-foreground/85`, a draw is outlined. Tapping a dot selects that Game.

### P10 · Spotlight Game card

Set by #4, see [4-head-to-head.md](4-head-to-head.md#shared-patterns-this-ticket-sets).

- The Game card seen from two Players' side: those two lit, everyone else faded, and a tag in the outcome colours ("Ahmet won", "Cem won", "Draw") at the end of the date's line, above the avatars. A separate component next to the Games tab's card, which shares its layout (date's line above the avatars, both right-aligned; the tag takes the right edge and the date starts the line).
- Tapping it opens the [Game page](#p12--game-page) (added by #7).

### P11 · Copy-link control

Set by #5, see [5-invites-and-claims.md](5-invites-and-claims.md#shared-patterns-this-ticket-sets).

- A link to send: a muted, bordered, non-editable box with the link, a full-width primary **Copy link** button that copies in one tap ("✓ Copied" and a toast), and an optional outline **Share…** button that opens the phone's share sheet, hidden where the browser can't share. #8 reuses it for the Public Stats Page link, in the [Share the Leaderboard](8-public-stats-page.md#share-the-leaderboard) drawer.

### P12 · Game page

Set by #7, see [7-correcting-games.md](7-correcting-games.md#game-page).

- **Every Game has one page**, opened from a Games tab card, a [Victory medal](#p6--victory-medal) or the Head-to-Head [Spotlight Game card](#p10--spotlight-game-card), with a back button named after where you came from.
- A Winner hero (crown, 80 px avatar, "{Winner} won", the full date), then the Players with their Final Scores, Winner first. **Admins** get a full-width outline **Edit Game** and a ghost **Delete Game** under it; other Members see the page without them.
- Later tickets add to this page rather than adding menus to Game cards.

### P13 · Confirmation dialog

Set by #7, see [7-correcting-games.md](7-correcting-games.md#delete-confirmation).

<img src="img/delete-game.png" width="260" alt="Delete this Game? dialog with a mini Game card and a red Delete Game button over Cancel">

- **Anything that can't be undone, or that changes who holds power in the Group (added by #9), asks first**, in a centred shadcn `AlertDialog`: a question as the title, one line saying what will happen, an optional small picture of what's affected, then a full-width primary button named after the action over an outline **Cancel**.
- The action button uses the **primary** colour, not shadcn's `destructive` red, so the app keeps one accent.
- Other actions that can be redone (e.g. Make a new link in #5) don't ask. Changing a role does ask, both ways (see [9-roles.md](9-roles.md#role-confirmation)).

### P14 · Leaderboard board

Set by #8, see [8-public-stats-page.md](8-public-stats-page.md#leaderboard-podium).

<img src="img/leaderboard-podium.png" width="260" alt="Leaderboard with a podium: Deniz 2nd, Cem 1st with a red crown above his avatar on a red step, Ahmet 3rd, then a table from 4th down and a tie-break note">

- The top three on a **podium** (2nd, 1st, 3rd), each with avatar, short name, wins and "Games · Win Rate", on a step showing the place. The leader has a red crown above a red-ringed avatar and a red step. Missing places show a plain grey placeholder.
- Then #3's compact table from 4th down, then the muted note "Level on wins? Head-to-Head decides, then Win Rate."
- Used by the Leaderboard tab (spots and rows open Player pages) and the Public Stats Page (nothing to tap).
- **Ranking**: wins, then Head-to-Head among those level on wins, then Win Rate, then most recent win, then name. **No shared ranks.** See [Ranking and tie-breaks](8-public-stats-page.md#ranking-and-tie-breaks).

### P15 · Role badge

Set by #9, see [9-roles.md](9-roles.md#shared-patterns-this-ticket-sets).

<img src="img/roles-players.png" width="260" alt="Players tab with an outline Owner badge on Ahmet's row and an outline Admin badge on Deniz's row, before the chevron">

- An outline `Badge` in muted text, **"Owner"** or **"Admin"**; a Member has none. Shown to everyone, only on the Players tab's rows (before the chevron) and under the name on the [Player page](#p7--player-page). It is **not** part of the [Player row](#p4--player-row-player-picker-and-player-order), so other screens don't show roles.

## Screens

Each ticket links its screens here once its design step is done.

| Ticket                          | Screens                                           | Design                                      |
| ------------------------------- | ------------------------------------------------- | ------------------------------------------- |
| #6 Guests and recording Games   | Record Game, add Guest, Games (history), Players  | [Agreed](6-guests-and-games.md)             |
| #3 Leaderboard and Player stats | Leaderboard, Player page, Players rows            | [Agreed](3-leaderboard-and-player-stats.md) |
| #4 Head-to-Head                 | Head-to-Head, Player page button                  | [Agreed](4-head-to-head.md)                 |
| #5 Invites and Claims           | Invite a Guest, accept Invite                     | [Agreed](5-invites-and-claims.md)           |
| #7 Correcting Games             | Game page, Edit Game, delete confirmation         | [Agreed](7-correcting-games.md)             |
| #8 Public Stats Page            | Public Stats Page, share link, Leaderboard podium | [Agreed](8-public-stats-page.md)            |
| #9 Roles                        | Role badges, Make / Remove Admin, confirmation    | [Agreed](9-roles.md)                        |

Sign-in, sign-up and Profile use Clerk's prebuilt components with Clerk's shadcn theme, and get no design of their own.
