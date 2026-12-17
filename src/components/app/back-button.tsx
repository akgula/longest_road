import { ChevronLeftIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "~/components/ui/button";

export function BackButton({ href, label }: { href: string; label: string }) {
  return (
    <Button
      variant="ghost"
      nativeButton={false}
      className="h-11 self-start px-2 text-base text-muted-foreground"
      render={<Link href={href} />}
    >
      <ChevronLeftIcon />
      {label}
    </Button>
  );
}
