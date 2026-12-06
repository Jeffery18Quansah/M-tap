import type { Icon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import Link from "next/link";

interface KpiCardInterface {
  icon: Icon;
  label: string;
  value: string;
  // One short line under the number; may hold coloured parts.
  detail: ReactNode;
  // Opens the page behind the number.
  href?: string;
}

// A compact figure with an icon, used in the row under the money headline.
export default function KpiCard({ icon: IconComponent, label, value, detail, href }: KpiCardInterface) {
  const body = (
    <>
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <span className="flex size-8 items-center justify-center rounded-xl bg-muted text-foreground">
          <IconComponent size={17} weight="duotone" aria-hidden="true" />
        </span>
        {label}
      </div>
      <p className="font-heading text-3xl font-extrabold tracking-tight tabular-nums">{value}</p>
      <p className="text-sm text-muted-foreground">{detail}</p>
    </>
  );
  const className = "flex flex-col gap-3 rounded-[1.75rem] border bg-card p-5";

  return href ? (
    <Link
      href={href}
      className={`${className} transition-colors hover:border-foreground/25 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none`}
    >
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}
