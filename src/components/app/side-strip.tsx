import { type ComponentProps } from "react";

import { ScrollArea, ScrollBar } from "~/components/ui/scroll-area";
import { cn } from "~/lib/utils";

interface SideStripProps extends Omit<ComponentProps<"div">, "className"> {
  centredOnDesktop?: boolean;
}

export function SideStrip({
  children,
  centredOnDesktop = false,
  ...props
}: SideStripProps) {
  return (
    <ScrollArea className="-mx-4">
      <div
        className={cn(
          "flex w-max px-4 pt-1 pb-3",
          centredOnDesktop && "md:mx-auto",
        )}
        {...props}
      >
        {children}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
