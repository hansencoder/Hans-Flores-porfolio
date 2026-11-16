import * as React from "react";
import { cn } from "@/lib/utils";

export interface ScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  maxHeight?: string | number;
}

export function ScrollArea({
  className,
  children,
  style,
  maxHeight,
  ...props
}: ScrollAreaProps) {
  return (
    <div
      className={cn("relative overflow-y-auto overflow-x-hidden", className)}
      style={{
        maxHeight: maxHeight ?? undefined,
        scrollbarWidth: "thin",
        scrollbarColor: "var(--surface-border) transparent",
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}
