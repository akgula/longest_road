# Longest Road

A place for a circle of friends to record the Catan games they play together and see who has been winning.

## Language

### People

**Member**:
A person with an account who belongs to a **Group**, having joined by invite.
_Avoid_: User, account

**Profile**:
The single name and picture a person with an account shows in every **Group** they belong to. A **Guest** has only a name, which a **Claim** replaces with the claimer's **Profile**.
_Avoid_: Account, user settings

**Owner**:
The **Member** who created a **Group**. Each **Group** has exactly one **Owner**, who is permanently an **Admin** and the only one who can change other **Members**' roles.
_Avoid_: Super admin, creator

**Admin**:
A **Member** who may create **Guests** and their **Invites**, and correct or remove a **Group**'s recorded **Games**.
_Avoid_: Moderator, manager

**Guest**:
A named person inside one **Group** who has no account, created by an **Admin**. A **Guest** can be recorded in **Games** and later taken over by a **Claim**.
_Avoid_: Placeholder, anonymous player

**Player**:
Anyone, **Member** or **Guest**, as they appear in the **Games** of one **Group**. A person in several **Groups** is a separate **Player** in each, and stats never cross **Groups**.
_Avoid_: Participant

**Claim**:
A person with an account taking over a **Guest** through its **Invite**, which makes them a **Member** whose game history is that **Guest**'s. A person can **Claim** one **Guest** in each of any number of **Groups**, all under their single **Profile**, while each **Group** keeps its own stats.
_Avoid_: Merge, link

### Games

**Game**:
One completed play of Catan, in any edition or with any expansion, by two to six **Players** of a **Group** on a given date. Several **Games** may share a date.
_Avoid_: Match, session, round

**Winner**:
The single **Player** who won a **Game**. Every **Game** has exactly one.
_Avoid_: Champion, first place

**Final Score**:
The victory points (VP) a **Player** held when a **Game** ended, shown as e.g. "15 VP". It is optional and may be unrecorded for any **Player**. The **Winner**'s recorded **Final Score** must be higher than every other **Player**'s, with no ties; when the **Winner**'s is unrecorded there is nothing to compare.
_Avoid_: Points, result

**Storyline**:
A short tag on a **Game**, such as "3rd win in a row" or "Ended Sam's 3-game run", worked out from the **Group**'s earlier **Games** when the **Game** is recorded, and again only when that **Game** is corrected; other **Games** being corrected or deleted never change it. A **Game** shows its **Storylines** highest priority first; when nothing else applies it gets the **Winner**'s win count.
_Avoid_: Badge, achievement, label

### Stats

**Win Rate**:
The share of a **Player**'s **Games** that they were the **Winner** of.
_Avoid_: Win percentage, win ratio

**Shared Game**:
A **Game** in which two given **Players** both played.
_Avoid_: Common game, mutual game

**Head-to-Head**:
A chess-style win–loss–draw record between two **Players** over their **Shared Games**. A **Player** gets a win when they are the **Winner**, a loss when the other is, and a draw when neither is.
_Avoid_: Rivalry, versus record, matchup

### Groups

**Group**:
An invite-only circle of **Players** who play together and share one game history and set of stats.
_Avoid_: Session, league, club

**Invite**:
A single-use link for one **Guest** that lets a person join the **Group** as a **Member** by making a **Claim** on that **Guest**. Apart from the **Owner**, an **Invite** is the only way to become a **Member**.
_Avoid_: Invitation code, join link

**Public Stats Page**:
A shareable link to a **Group**'s **Leaderboard** that anyone can view without logging in.
_Avoid_: Share page, public profile

**Leaderboard**:
The ranking of a **Group**'s **Players** by total wins, showing each **Player**'s wins, **Games** played and **Win Rate**. **Players** level on wins are ordered by **Head-to-Head** among themselves, then by **Win Rate**, then by who won most recently, so no two **Players** share a rank.
_Avoid_: Standings, rankings, scoreboard
