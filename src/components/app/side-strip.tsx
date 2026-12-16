import { type ComponentProps } from "react";

import { ScrollArea, ScrollBar } from "~/components/ui/scroll-area";

export function SideStrip({
  children,
  ...props
}: Omit<ComponentProps<"div">, "className">) {
  return (
    <ScrollArea className="-mx-4">
      <div className="flex w-max px-4 pt-1 pb-3" {...props}>
        {children}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
