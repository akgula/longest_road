import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { redirect } from "next/navigation";

import { groupPath } from "~/components/app/group-tabs";
import { buttonVariants } from "~/components/ui/button";
import { cn } from "~/lib/utils";
import { api } from "~/trpc/server";

export default async function Home() {
  const { userId } = await auth();
  if (userId) {
    const { groupId } = await api.group.land();
    redirect(groupPath(groupId, "games"));
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-8 px-4 py-12">
      <div className="space-y-3">
        <h1 className="text-4xl font-bold tracking-tight">Longest Road</h1>
        <p className="text-lg text-muted-foreground">
          Record every Catan Game your Group plays and settle who has really
          been winning.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <Link
          href="/sign-in"
          className={cn(buttonVariants(), "h-12 text-base")}
        >
          Sign in
        </Link>
        <Link
          href="/sign-up"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-12 text-base",
          )}
        >
          Sign up
        </Link>
      </div>
    </main>
  );
}
