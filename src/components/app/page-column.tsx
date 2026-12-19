import { cn } from "~/lib/utils";

function PageTitle({
  title,
  action,
}: {
  title: string;
  action?: React.ReactNode;
}) {
  const heading = (
    <h1 className="text-2xl font-semibold md:sr-only">{title}</h1>
  );
  if (!action) return heading;
  return (
    <div className="flex items-center justify-between gap-2 md:justify-end">
      {heading}
      {action}
    </div>
  );
}

export function PageColumn({
  title,
  action,
  wide = false,
  children,
}: {
  title?: string;
  action?: React.ReactNode;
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
      {title && <PageTitle title={title} action={action} />}
      {children}
    </div>
  );
}
