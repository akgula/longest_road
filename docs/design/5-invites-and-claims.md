# #5 Invites and Claims

Screens for ticket #5. Vocabulary follows `GLOSSARY.md`; the signed-in screens sit inside the agreed [frame](README.md), and the accept Invite page is a public page outside it.

| Screen                              | Status |
| ----------------------------------- | ------ |
| [Invite a Guest](#invite-a-guest)   | Agreed |
| [Accept Invite](#accept-invite)     | Agreed |
| [After accepting](#after-accepting) | Agreed |

The screenshots were taken from a throwaway prototype with fake data and fake Profile pictures. In them, Ahmet (an Admin) invites the Guest "Cem", and Cem signs in as "Cem Kaya". The link shows the prototype's `localhost` address; the real one uses the app's own address.

## Invite a Guest

An **Admin** invites a **Guest** from that Guest's [Player page](3-leaderboard-and-player-stats.md#player-page). (Prototype variant A, "Button → Drawer".)

<img src="img/invite-guest.png" width="260" alt="Cem's Player page seen by an Admin: back button to Players, Cem's dashed guest avatar, the name Cem and a Guest badge, three stat cards (9 Wins, 43 Games, 21% Win Rate), a full-width outline Head-to-Head with you button, then a full-width outline button with a user-plus icon reading Invite Cem, then Victories"> <img src="img/invite-drawer.png" width="260" alt="The Invite Cem drawer over the Player page: the title Invite Cem, a line explaining that when Cem opens the link and signs in, Cem's 43 Games become theirs and they show up with their own name and picture, a box with a link icon and the truncated invite link, a full-width red Copy link button, a full-width outline Share button, and a ghost Make a new link button">

### Decisions

- **Invite button**: a full-width **outline** `Button` (`h-11`, lucide `UserPlus`), **"Invite {Guest name}"**, on a Guest's Player page, under "Head-to-Head with you" and above Victories. Only **Admins** (which includes the Owner) see it, and only on a **Guest's** page. Members who aren't Admins see the page as it is today.
- Tapping it opens a bottom **`Drawer`**, **"Invite {Guest name}"**, with:
  - a description: "Send this link to {Guest}. When they open it and sign in, {Guest}'s {N} Games become theirs and they show up with their own name and picture."
  - the link in a muted, bordered box (lucide `Link` icon, the address without `https://`, truncated with "…"). It is shown, not editable.
  - **Copy link**: a full-width primary `Button` (`h-11`, lucide `Copy`). One tap copies the link. See [Copy-link control](#shared-patterns-this-ticket-sets).
  - **Share…**: a full-width outline `Button` (`h-11`, lucide `Share2`) that opens the phone's own share sheet (the Web Share API, `navigator.share`), so the Admin can send the link straight to a chat. It shares the title "Join {Group}", the text "{Admin} invited you to join {Group} on Longest Road as {Guest}." and the link. **It is hidden where the browser can't share** (no `navigator.share`, e.g. some desktop browsers and any non-HTTPS page).
  - a ghost **Make a new link** button (lucide `RefreshCw`). There is no "works once" note under the buttons; the product owner dropped it after trying the build. The link box has the same 12 px (`gap-3`) above it as between it and Copy link.
- **One live link per Guest.** The first time the drawer is opened for a Guest, it makes the Invite. Opening it again shows **the same link** for as long as it's unused, so a link already pasted in a chat keeps working. **Make a new link** replaces it: the old link stops working at once and gets the ["no longer valid"](#accept-invite) page.

### Small details (decided, not asked)

- **Copied feedback**: Copy link turns into "✓ Copied" for 2 seconds, and a `Sonner` toast says "Invite link copied". If the browser refuses the clipboard, a toast says "Couldn't copy. Press and hold the link to copy it.", and the link box text stays selectable.
- **While the link loads** (every time the drawer opens, even for the same link), the link box stays in place with its link icon and a pulsing shadcn `Skeleton` bar where the address goes (no text), and Copy link and Share… are shown but disabled. If it fails, the box says "Couldn't make the link. Close this and try again."
- **Make a new link** asks for no confirmation. It swaps the link in place and toasts "New link made. The old one no longer works."
- **Invites don't expire.** A link stops working only once it has been used or replaced.
- **The link**: `/invite/{token}`, with an unguessable token (at least 128 random bits, base64url).
- **The Players list doesn't mark invited Guests.** It stays as it is; the Invite lives on the Player page only.
- **Desktop (≥ `md`)**: the same bottom drawer, like the Group switcher's.

## Accept Invite

The public page the link opens, `/invite/{token}`. Anyone can open it, signed in or not. It sits **outside the app frame**: a plain top bar with the "Longest Road" wordmark on the left and, when signed in, the [account menu](README.md#p1--app-shell-and-navigation) on the right, then one centred column (`max-w-md`). (Prototype variant A, "Invitation card".)

<img src="img/accept-invite.png" width="260" alt="The Invite page signed out: a Longest Road top bar, then a card reading Ahmet invited you to join, Sunday Catan in large type, a bordered row with Cem's dashed guest avatar, Play as Cem with a Guest badge and 9 wins in 43 Games, the line Accepting makes Cem's Games yours. You'll show up with your own name and picture., a full-width red Sign in to accept button, and the muted line New here? You can create an account there."> <img src="img/accept-invite-signed-in.png" width="260" alt="The same card for someone already signed in: the avatar in the top bar, and the button reads Accept invite, with the muted line Signed in as Cem Kaya, Not you? under it">

<img src="img/accept-invite-used.png" width="260" alt="A dashed empty state with a broken-link icon: This invite is no longer valid. It has already been used. Ask an Admin of Sunday Catan for a new link."> <img src="img/accept-invite-already-member.png" width="260" alt="A dashed empty state with a user-check icon: You're already in Sunday Catan. This invite is for Deniz, but you already play in Sunday Catan as Cem Kaya. Ask an Admin if it was meant for someone else. A red Open Sunday Catan button">

### Decisions

- **The invitation card**: one shadcn `Card` with, from top to bottom:
  - "**{Admin} invited you to join**" (muted `text-sm`) over the **Group name** (`text-2xl font-semibold`). The Admin is whoever made the Invite, by their short name. If that Admin is no longer in the Group, the line reads "You're invited to join".
  - a bordered row: the Guest's avatar (48 px), "**Play as {Guest}**" with the "Guest" `Badge`, and "{W} wins in {N} Games" in muted text under it.
  - "Accepting makes {Guest}'s Games yours. You'll show up with your own name and picture." (muted, centred).
  - the action, below.
- **Signed out**: a full-width primary **Sign in to accept** (`h-11`), with "New here? You can create an account there." under it. It opens Clerk's sign-in, whose own sign-up link covers new people. Both bring the person back to the Invite.
- **Coming back from sign-in accepts straight away.** There is no second tap: the Claim happens, and the person lands on the [Games tab](#after-accepting). If the Invite turns out to be used, or the person is already a Member of the Group, they get that page instead.
- **Already signed in when opening the link**: nothing happens on its own. The card shows a full-width primary **Accept invite** (`h-11`), with "Signed in as {Profile name} · **Not you?**" under it. "Not you?" signs out and stays on the Invite.
- **No longer valid** (used, replaced by a new link, or an unknown token): the shared P3 empty state, lucide `Link2Off`, "**This invite is no longer valid**", "It has already been used. Ask an Admin of {Group} for a new link." It has no action. For an unknown token the Group isn't known, so it reads "Ask an Admin for a new link."
- **Already a Member of this Group** (accepting an Invite for another Guest there): the P3 empty state, lucide `UserCheck`, "**You're already in {Group}**", "This invite is for {Guest}, but you already play in {Group} as {Profile name}. Ask an Admin if it was meant for someone else.", and a primary **Open {Group}** button to its Games tab.

### Small details (decided, not asked)

- **Accepting** shows the button as "Accepting…" and disabled. When accepting starts on its own after sign-in, the card shows that same state.
- **The way back from Clerk**: "Sign in to accept" goes to `/sign-in?redirect_url=/invite/{token}?accept=1`. The Invite page sees `accept=1`, accepts and then replaces the URL, so going back or reloading doesn't accept twice. Accepting is safe to retry anyway.
- **Opening your own used Invite** (you already claimed this Guest) isn't an error: it goes straight to the Group's Games tab.
- **The public lookup by token** shows only what the card needs: the Group name, the Admin's short name, and the Guest's name, colour, wins and Games. It never shows the Group's other Players.
- The page is the same on desktop: the card stays in its `max-w-md` column.

## After accepting

<img src="img/accept-invite-joined.png" width="260" alt="The Games tab of Sunday Catan right after accepting: Cem now appears with Cem Kaya's Profile picture in the Game cards, and a toast at the bottom reads Welcome to Sunday Catan, Cem's 43 Games are now yours.">

- Accepting lands on the **Games tab of the Group just joined**, which also becomes the Group last visited and appears in the Group switcher.
- A `Sonner` success toast: "**Welcome to {Group}**", with "{Guest}'s {N} Games are now yours." under it ("1 Game … is", and no second line with 0 Games).
- From then on the Player is shown **with the person's Profile name and picture** on every screen, with no "Guest" badge. The Guest name is no longer shown. (The Game cards in this screenshot are simplified; the real Games tab is unchanged.)

## Shared patterns this ticket sets

- **Copy-link control** (P11): a link someone has to send, shown as a muted, bordered, non-editable box (lucide `Link` icon, the address without `https://`, truncated), with a full-width primary **Copy link** `Button` (`h-11`) under it that copies in one tap. The button turns into "✓ Copied" for 2 seconds and a toast confirms. Under it, an optional full-width outline **Share…** `Button` opens the phone's share sheet, and is hidden where the browser can't share. Until the link is ready, the box shows a pulsing `Skeleton` bar instead of the address and both buttons stay in place, disabled; it can show an error message in the box instead. Build it as its own component in `src/components/app/`, taking the link, the toast text and the share text. #8 reuses it for the Public Stats Page link.
- **Player page** (P7): the Invite is added as the Admin-only "Invite {Guest}" button, as #3 planned.
