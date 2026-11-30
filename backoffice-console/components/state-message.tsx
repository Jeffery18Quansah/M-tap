import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface StateMessageInterface {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

// One layout for empty states and error states, so they look the same everywhere.
export default function StateMessage({ icon, title, description, action, className }: StateMessageInterface) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-10 text-center", className)}>
      <span className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        {icon}
      </span>
      <p className="font-heading font-semibold">{title}</p>
      {description && <p className="mt-1 max-w-xs text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
