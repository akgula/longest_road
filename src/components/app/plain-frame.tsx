import Link from "next/link";

import { AccountMenu } from "~/components/app/account-menu";

export function PlainFrame({
  signedIn,
  children,
}: {
  signedIn: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-2 px-4 md:px-6">
          <Link href="/" className="text-base font-semibold">
            Longest Road
          </Link>
          {signedIn && (
            <div className="ml-auto">
              <AccountMenu />
            </div>
          )}
        </div>
      </header>
      <main className="mx-auto w-full max-w-md flex-1 px-4 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        {children}
      </main>
    </div>
  );
}
