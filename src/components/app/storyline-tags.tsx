"use client";

import {
  CakeIcon,
  FlameIcon,
  HammerIcon,
  MedalIcon,
  RocketIcon,
  SparklesIcon,
  SunriseIcon,
  SwordIcon,
  SwordsIcon,
  TrophyIcon,
  UserPlusIcon,
  ZapIcon,
  type LucideIcon,
} from "lucide-react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import { type Storyline, type StorylineKind } from "~/lib/storylines";
import { cn } from "~/lib/utils";

interface StorylineLook {
  icon: LucideIcon;
  colours: string;
}

const LOOKS: Record<StorylineKind, StorylineLook> = {
  "win-milestone": { icon: MedalIcon, colours: "bg-amber-100 text-amber-700" },
  streak: { icon: FlameIcon, colours: "bg-orange-100 text-orange-600" },
  "streak-broken": { icon: SwordIcon, colours: "bg-sky-100 text-sky-700" },
  "drought-over": {
    icon: SunriseIcon,
    colours: "bg-yellow-100 text-yellow-700",
  },
  "debut-win": { icon: RocketIcon, colours: "bg-emerald-100 text-emerald-700" },
  "first-win": {
    icon: SparklesIcon,
    colours: "bg-emerald-100 text-emerald-700",
  },
  revenge: { icon: SwordsIcon, colours: "bg-rose-100 text-rose-600" },
  "close-game": { icon: ZapIcon, colours: "bg-orange-100 text-orange-600" },
  blowout: { icon: HammerIcon, colours: "bg-violet-100 text-violet-700" },
  "group-milestone": { icon: CakeIcon, colours: "bg-pink-100 text-pink-700" },
  debut: { icon: UserPlusIcon, colours: "bg-muted text-muted-foreground" },
  "win-count": { icon: TrophyIcon, colours: "bg-primary/10 text-primary" },
};

const SIZES = {
  sm: { button: "size-7", icon: "size-3.5", more: "text-xs" },
  lg: { button: "size-10", icon: "size-5", more: "text-sm" },
};

const WIGGLE_STAGGER_MS = 80;

function StorylineTag({
  storyline,
  size,
  order,
}: {
  storyline: Storyline;
  size: keyof typeof SIZES;
  order: number;
}) {
  const { icon: Icon, colours } = LOOKS[storyline.kind];
  return (
    <Popover>
      <PopoverTrigger
        aria-label={storyline.text}
        style={{ animationDelay: `${order * WIGGLE_STAGGER_MS}ms` }}
        className={cn(
          "flex items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50 motion-safe:animate-wiggle",
          SIZES[size].button,
          colours,
        )}
      >
        <Icon aria-hidden className={SIZES[size].icon} />
      </PopoverTrigger>
      <PopoverContent side="top" className="w-auto max-w-72 p-1.5">
        <span
          className={cn(
            "flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold",
            colours,
          )}
        >
          <Icon aria-hidden className="size-4 shrink-0" />
          {storyline.text}
        </span>
      </PopoverContent>
    </Popover>
  );
}

export function StorylineTags({
  storylines,
  size,
  max,
  className,
}: {
  storylines: Storyline[];
  size: keyof typeof SIZES;
  max?: number;
  className?: string;
}) {
  const shown = max === undefined ? storylines : storylines.slice(0, max);
  const hidden = storylines.length - shown.length;

  return (
    <ul
      aria-label="Storylines"
      className={cn("flex items-center gap-1.5", className)}
    >
      {shown.map((storyline, order) => (
        <li key={`${storyline.kind}-${storyline.text}`} className="flex">
          <StorylineTag storyline={storyline} size={size} order={order} />
        </li>
      ))}
      {hidden > 0 && (
        <li
          className={cn(
            "px-1 font-medium text-muted-foreground",
            SIZES[size].more,
          )}
        >
          +{hidden}
        </li>
      )}
    </ul>
  );
}
