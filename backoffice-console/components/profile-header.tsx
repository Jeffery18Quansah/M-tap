import type { ReactNode } from "react";

interface ProfileHeaderInterface {
  // Shown in the avatar: initials, or an icon when there are none.
  avatar: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  // A button or link beside the name, such as "Edit info".
  action?: ReactNode;
  label: string;
}

// The top of the account page: a yellow band with the avatar sitting over its edge, then the full
// name (it wraps rather than being cut off) with one line of detail under it.
export default function ProfileHeader({ avatar, title, subtitle, action, label }: ProfileHeaderInterface) {
  return (
    <section aria-label={label} className="overflow-hidden rounded-[1.75rem] border bg-card">
      <div className="relative h-20 overflow-hidden bg-primary sm:h-24" aria-hidden="true">
        <span className="absolute -top-16 -right-10 size-44 rounded-full border-[18px] border-[rgba(255,255,255,0.22)]" />
        <span className="absolute -bottom-20 left-1/3 size-36 rounded-full border-[14px] border-[rgba(255,255,255,0.14)]" />
      </div>
      <div className="flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end sm:px-6 sm:pb-6">
        <span className="relative -mt-10 flex size-20 shrink-0 items-center justify-center rounded-3xl bg-foreground font-heading text-2xl font-extrabold text-background ring-4 ring-card">
          {avatar}
        </span>
        <div className="min-w-0 flex-1 sm:pb-1">
          <p className="font-heading text-2xl leading-tight font-extrabold tracking-tight [overflow-wrap:anywhere]">{title}</p>
          {subtitle && <p className="mt-1 text-sm text-muted-foreground [overflow-wrap:anywhere]">{subtitle}</p>}
        </div>
        {action && <div className="shrink-0 sm:pb-1">{action}</div>}
      </div>
    </section>
  );
}
