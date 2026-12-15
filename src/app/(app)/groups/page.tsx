import { ChevronRightIcon } from "lucide-react";
import Link from "next/link";

import { CreateGroupForm } from "~/components/app/create-group-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { api } from "~/trpc/server";

export default async function GroupsPage() {
  const groups = await api.group.listMine();

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <h1 className="text-2xl font-bold tracking-tight">Your Groups</h1>
        {groups.length === 0 ? (
          <p className="text-muted-foreground">
            You&apos;re not in any Group yet. Create one for your Catan circle
            below.
          </p>
        ) : (
          <ul className="flex flex-col divide-y rounded-xl border">
            {groups.map((group) => (
              <li key={group.id}>
                <Link
                  href={`/groups/${group.id}`}
                  className="flex min-h-14 items-center gap-3 px-4 py-3 active:bg-muted"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      {group.name}
                    </span>
                    {group.isOwner && (
                      <span className="text-sm text-muted-foreground">
                        Owner
                      </span>
                    )}
                  </span>
                  <ChevronRightIcon className="size-5 shrink-0 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Card>
        <CardHeader>
          <CardTitle>New Group</CardTitle>
          <CardDescription>
            You&apos;ll be its Owner. Invite your friends once it exists.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CreateGroupForm />
        </CardContent>
      </Card>
    </div>
  );
}
