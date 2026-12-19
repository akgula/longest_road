import { cn } from "~/lib/utils";

export function PageColumn({
  wide = false,
  children,
}: {
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-2xl flex-col gap-6",
        wide && "md:max-w-[58rem]",
      )}
    >
      {children}
    </div>
  );
}
