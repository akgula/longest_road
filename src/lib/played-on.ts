const DAY_MS = 24 * 60 * 60 * 1000;

export function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function localIsoDate(now = new Date()) {
  return isoDate(new Date(now.getTime() - now.getTimezoneOffset() * 60_000));
}

export function isTimeZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone });
    return true;
  } catch {
    return false;
  }
}

export function todayIn(timeZone: string, now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function browserTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function formatPlayedOn(playedOn: string, today: string) {
  const daysAgo = Math.round(
    (Date.parse(today) - Date.parse(playedOn)) / DAY_MS,
  );
  if (daysAgo === 0) return "Today";
  if (daysAgo === 1) return "Yesterday";

  return spelledOut(playedOn, {
    weekday: "short",
    month: "short",
    year: playedOn.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
  });
}

function spelledOut(
  playedOn: string,
  options: Pick<Intl.DateTimeFormatOptions, "weekday" | "month" | "year">,
) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    ...options,
  })
    .formatToParts(new Date(`${playedOn}T12:00:00Z`))
    .filter((part) => part.type !== "literal")
    .map((part) => part.value)
    .join(" ");
}

export function formatFullDate(playedOn: string, today: string) {
  return spelledOut(playedOn, {
    weekday: "long",
    month: "long",
    year: playedOn.slice(0, 4) < today.slice(0, 4) ? "numeric" : undefined,
  });
}
