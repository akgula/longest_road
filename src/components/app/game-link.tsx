import Link from "next/link";

import { cn } from "~/lib/utils";

export function GameLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:opacity-80",
        className,
      )}
    >
      {children}
    </Link>
  );
}
