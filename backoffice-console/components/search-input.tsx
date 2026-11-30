import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";
import type { ComponentProps } from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// A text input with a search icon. Pass an aria-label, since there's no visible label.
export default function SearchInput({ className, ...props }: ComponentProps<"input">) {
  return (
    <div className={cn("relative", className)}>
      <MagnifyingGlassIcon
        size={18}
        className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input type="search" className="h-11 rounded-2xl bg-card pr-4 pl-11 text-sm" {...props} />
    </div>
  );
}
