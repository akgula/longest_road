import { Badge } from "~/components/ui/badge";
import { type PlayerIdentity } from "~/lib/player-identity";

const ROLE_LABELS: Partial<Record<PlayerIdentity["role"], string>> = {
  owner: "Owner",
  admin: "Admin",
};

export function RoleBadge({
  player,
}: {
  player: Pick<PlayerIdentity, "role">;
}) {
  const label = ROLE_LABELS[player.role];
  if (!label) return null;
  return (
    <Badge variant="outline" className="text-muted-foreground">
      {label}
    </Badge>
  );
}
