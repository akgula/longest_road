import Link from "next/link";

import { buttonVariants } from "~/components/ui/button";
import { cn } from "~/lib/utils";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-4 px-4">
      <h1 className="text-2xl font-bold">Nothing here</h1>
      <p className="text-muted-foreground">
        This page doesn&apos;t exist, or it belongs to a Group you&apos;re not a
        Member of.
      </p>
      <Link href="/groups" className={cn(buttonVariants(), "h-12 text-base")}>
        Back to your Groups
      </Link>
    </main>
  );
}
