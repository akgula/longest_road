import { Card } from "~/components/ui/card";

export interface StatFigure {
  label: string;
  value: string | number;
}

export function StatFigures({ figures }: { figures: StatFigure[] }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {figures.map((figure) => (
        <Card key={figure.label} className="items-center gap-1 text-center">
          <span className="text-3xl font-semibold tabular-nums">
            {figure.value}
          </span>
          <span className="text-sm text-muted-foreground">{figure.label}</span>
        </Card>
      ))}
    </div>
  );
}
