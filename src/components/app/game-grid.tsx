export function GameGrid({
  label,
  children,
}: {
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <ul
      aria-label={label}
      className="grid grid-cols-[repeat(auto-fill,minmax(20rem,1fr))] gap-3"
    >
      {children}
    </ul>
  );
}
