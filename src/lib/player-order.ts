interface OrderedPlayer {
  name: string;
  role: string;
}

export function membersThenGuests(a: OrderedPlayer, b: OrderedPlayer) {
  return (
    Number(a.role === "guest") - Number(b.role === "guest") ||
    a.name.localeCompare(b.name)
  );
}
