import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

// A plain <select> styled like our inputs. Native selects work well with keyboards,
// screen readers and phone pickers, which matters more here than a custom look.
export default function NativeSelect({ className, ...props }: ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-2xl border border-input bg-card px-4 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive",
        className,
      )}
      {...props}
    />
  );
}
