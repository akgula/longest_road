export const GUEST_COLOURS = [
  "bg-amber-100 text-amber-800 border-amber-400",
  "bg-lime-100 text-lime-800 border-lime-500",
  "bg-emerald-100 text-emerald-800 border-emerald-400",
  "bg-teal-100 text-teal-800 border-teal-400",
  "bg-sky-100 text-sky-800 border-sky-400",
  "bg-blue-100 text-blue-800 border-blue-400",
  "bg-indigo-100 text-indigo-800 border-indigo-400",
  "bg-violet-100 text-violet-800 border-violet-400",
] as const;

export function guestColourOf(playerId: string) {
  let hash = 0;
  for (const char of playerId) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return GUEST_COLOURS[hash % GUEST_COLOURS.length] ?? GUEST_COLOURS[0];
}
