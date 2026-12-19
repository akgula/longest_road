import { type ComponentProps } from "react";

import { ScrollArea, ScrollBar } from "~/components/ui/scroll-area";

type SideStripProps = Omit<ComponentProps<"div">, "className">;

export function SideStrip({ children, ...props }: SideStripProps) {
  return (
    <ScrollArea className="-mx-4">
      <div className="flex w-max px-4 pt-1 pb-3" {...props}>
        {children}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
