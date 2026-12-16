const DAY_MS = 24 * 60 * 60 * 1000;

export function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function localIsoDate(now = new Date()) {
  return isoDate(new Date(now.getTime() - now.getTimezoneOffset() * 60_000));
}

export function formatPlayedOn(playedOn: string, today: string) {
  const daysAgo = Math.round(
    (Date.parse(today) - Date.parse(playedOn)) / DAY_MS,
  );
  if (daysAgo === 0) return "Today";
  if (daysAgo === 1) return "Yesterday";

  return new Date(`${playedOn}T12:00:00Z`).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: playedOn.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
  });
}
