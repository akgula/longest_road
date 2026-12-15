# Clerk for identity only, not Clerk Organizations

Clerk handles sign-up, sign-in, sessions and each person's Profile (name and picture, edited with Clerk's own components and read by user id), and nothing else. Groups, membership, roles (Owner, Admin, Member), Guests, Invites and Games all live in our own Postgres database, keyed by the Clerk user id. Clerk Organizations look like a natural fit for Groups, but they can't represent Guests or Claims. Using them would split a Group across two systems and force our Owner rule (a permanent Admin, and the only one who can change roles) into Clerk's role model.

## Considered Options

- **Clerk Organizations as Groups**: rejected. Membership, roles and email invites would come for free, but Guests, Games and Claims would still live in our database, so one Group would be spread across two systems. Our Invite is always for a specific Guest and claims it on joining, which Clerk's invitations don't model.

## Consequences

- We build Invites ourselves: a single-use token tied to a Guest, shared by any channel, with no email sending.
- Every access check (is this person a Member, an Admin, the Owner?) is a query against our own tables, enforced in tRPC procedure middleware.
- Switching auth providers later means remapping one user id column, not migrating Group data.
