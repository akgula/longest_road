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
      className="flex flex-col gap-3 md:grid md:grid-cols-[repeat(auto-fill,minmax(20rem,1fr))]"
    >
      {children}
    </ul>
  );
}
