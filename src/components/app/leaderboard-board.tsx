import { CrownIcon } from "lucide-react";
import Link from "next/link";

import { playerPath } from "~/components/app/group-tabs";
import { PlayerAvatar } from "~/components/app/player-avatar";
import { countOfGames } from "~/lib/count-of-games";
import { shortNames } from "~/lib/short-names";
import { cn } from "~/lib/utils";
import { formatWinRate } from "~/lib/win-rate";
import { type LeaderboardEntry } from "~/server/domain/stats";

const PODIUM_PLACES = 3;
const numberColumn = "shrink-0 text-right tabular-nums";

interface Place {
  order: string;
  step: string;
}

const PLACES: readonly Place[] = [
  { order: "order-2", step: "h-24" },
  { order: "order-1", step: "h-16" },
  { order: "order-3", step: "h-11" },
];

function placeOf(rank: number): Place {
  return PLACES[rank - 1] ?? PLACES[PLACES.length - 1]!;
}

interface BoardEntry {
  entry: LeaderboardEntry;
  shortName: string;
  isViewer: boolean;
}

function labelOf({ rank, player, wins, games, winRate }: LeaderboardEntry) {
  return `${rank}. ${player.name}: ${wins} wins, ${games} Games, ${formatWinRate(winRate)} Win Rate`;
}

function EntryLink({
  board,
  linksInGroup,
  className,
  children,
}: {
  board: BoardEntry;
  linksInGroup?: string;
  className: string;
  children: React.ReactNode;
}) {
  if (linksInGroup === undefined) {
    return (
      <div role="group" aria-label={labelOf(board.entry)} className={className}>
        {children}
      </div>
    );
  }
  return (
    <Link
      href={playerPath(linksInGroup, board.entry.player.id, "leaderboard")}
      aria-current={board.isViewer ? "true" : undefined}
      aria-label={labelOf(board.entry)}
      className={cn(className, "active:bg-muted")}
    >
      {children}
    </Link>
  );
}

function Step({ rank, className }: { rank: number; className: string }) {
  return (
    <span
      className={cn(
        "flex w-full items-start justify-center rounded-t-lg pt-1.5 text-lg font-semibold tabular-nums",
        placeOf(rank).step,
        className,
      )}
    >
      {rank}
    </span>
  );
}

function PodiumSpot({
  board,
  linksInGroup,
}: {
  board: BoardEntry;
  linksInGroup?: string;
}) {
  const { entry, shortName, isViewer } = board;
  const isLeader = entry.rank === 1;

  return (
    <li className={cn("flex min-w-0", placeOf(entry.rank).order)}>
      <EntryLink
        board={board}
        linksInGroup={linksInGroup}
        className="flex w-full min-w-0 flex-col items-center gap-1 rounded-t-lg pt-2"
      >
        {isLeader && (
          <CrownIcon
            role="img"
            aria-label="Leader"
            className="size-5 fill-primary/15 text-primary"
          />
        )}
        <PlayerAvatar
          player={entry.player}
          className={cn(
            isLeader ? "size-16 ring-2 ring-primary" : "size-12",
            "mb-1",
          )}
        />
        <span
          className={cn(
            "max-w-full truncate px-1 text-base",
            isLeader && "font-semibold",
            isViewer && "text-primary",
          )}
        >
          {shortName}
        </span>
        <span className="text-sm tabular-nums">
          <span className="font-semibold">{entry.wins}</span>{" "}
          {entry.wins === 1 ? "win" : "wins"}
        </span>
        <span className="mb-1 text-xs text-muted-foreground tabular-nums">
          {countOfGames(entry.games)} · {formatWinRate(entry.winRate)}
        </span>
        <Step
          rank={entry.rank}
          className={
            isLeader
              ? "bg-primary text-primary-foreground"
              : isViewer
                ? "bg-primary/10 text-primary"
                : "bg-muted text-muted-foreground"
          }
        />
      </EntryLink>
    </li>
  );
}

function EmptyPlace({ rank }: { rank: number }) {
  return (
    <li
      aria-hidden
      className={cn(
        "flex min-w-0 flex-col items-center gap-1 pt-2",
        placeOf(rank).order,
      )}
    >
      <span className="mb-1 size-12 rounded-full bg-muted" />
      <span className="text-base text-muted-foreground">—</span>
      <span className="text-sm">&nbsp;</span>
      <span className="mb-1 text-xs">&nbsp;</span>
      <Step
        rank={rank}
        className="border border-b-0 border-dashed text-muted-foreground/50"
      />
    </li>
  );
}

function Podium({
  boards,
  linksInGroup,
}: {
  boards: BoardEntry[];
  linksInGroup?: string;
}) {
  const places = Array.from({ length: PODIUM_PLACES }, (_, index) => index + 1);

  return (
    <ol
      aria-label="Podium"
      className="grid grid-cols-3 items-end gap-2 border-b"
    >
      {places.map((rank) => {
        const board = boards[rank - 1];
        return board ? (
          <PodiumSpot key={rank} board={board} linksInGroup={linksInGroup} />
        ) : (
          <EmptyPlace key={rank} rank={rank} />
        );
      })}
    </ol>
  );
}

function Table({
  boards,
  linksInGroup,
}: {
  boards: BoardEntry[];
  linksInGroup?: string;
}) {
  return (
    <div className="flex flex-col">
      <div
        aria-hidden
        className="flex items-end gap-3 border-b px-2 pb-2 text-xs text-muted-foreground"
      >
        <span className="w-5 shrink-0 text-center">#</span>
        <span className="flex-1">Player</span>
        <span className={cn(numberColumn, "w-10")}>Wins</span>
        <span className={cn(numberColumn, "w-10")}>Games</span>
        <span className={cn(numberColumn, "w-12")}>Win Rate</span>
      </div>
      <ol aria-label="From 4th" className="flex flex-col divide-y">
        {boards.map((board) => {
          const { rank, player, wins, games, winRate } = board.entry;
          return (
            <li key={player.id}>
              <EntryLink
                board={board}
                linksInGroup={linksInGroup}
                className={cn(
                  "flex min-h-12 items-center gap-3 px-2 py-1.5",
                  board.isViewer && "bg-primary/5",
                )}
              >
                <span className="flex w-5 shrink-0 justify-center text-sm text-muted-foreground tabular-nums">
                  {rank}
                </span>
                <span className="flex min-w-0 flex-1 items-center gap-3">
                  <PlayerAvatar player={player} />
                  <span className="truncate text-base">{board.shortName}</span>
                </span>
                <span className={cn(numberColumn, "w-10 font-semibold")}>
                  {wins}
                </span>
                <span
                  className={cn(numberColumn, "w-10 text-muted-foreground")}
                >
                  {games}
                </span>
                <span
                  className={cn(numberColumn, "w-12 text-muted-foreground")}
                >
                  {formatWinRate(winRate)}
                </span>
              </EntryLink>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function LeaderboardBoard({
  entries,
  viewerPlayerId,
  linksInGroup,
}: {
  entries: LeaderboardEntry[];
  viewerPlayerId?: string;
  linksInGroup?: string;
}) {
  const names = shortNames(entries.map((entry) => entry.player.name));
  const boards = entries.map((entry, index) => ({
    entry,
    shortName: names[index] ?? entry.player.name,
    isViewer: entry.player.id === viewerPlayerId,
  }));
  const rest = boards.slice(PODIUM_PLACES);

  return (
    <div className="flex flex-col gap-4">
      <Podium
        boards={boards.slice(0, PODIUM_PLACES)}
        linksInGroup={linksInGroup}
      />
      {rest.length > 0 && <Table boards={rest} linksInGroup={linksInGroup} />}
      {entries.length > 1 && (
        <p className="text-center text-xs text-muted-foreground">
          Level on wins? Head-to-Head decides, then Win Rate.
        </p>
      )}
    </div>
  );
}
