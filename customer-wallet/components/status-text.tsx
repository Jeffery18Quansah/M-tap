import type { StatusDisplay, StatusTone } from "@/lib/status";
import { cn } from "@/lib/utils";

const toneClasses: Record<StatusTone, string> = {
  success: "text-success",
  warning: "text-warning",
  danger: "text-destructive",
  info: "text-info",
  muted: "text-muted-foreground",
};

interface StatusTextInterface {
  status: StatusDisplay;
  className?: string;
}

// Status is shown as plain coloured text: no pill background and no leading dot.
export default function StatusText({ status, className }: StatusTextInterface) {
  return (
    <span className={cn("text-sm font-medium", toneClasses[status.tone], className)}>
      {status.label}
    </span>
  );
}
