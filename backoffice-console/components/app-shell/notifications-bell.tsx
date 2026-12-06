"use client";

import {
  BellIcon,
  CreditCardIcon,
  HeartbeatIcon,
  PackageIcon,
  ShieldWarningIcon,
  StorefrontIcon,
  type Icon,
} from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import type { NotificationKind, NotificationModel } from "@/models/notification";
import { useMarkNotificationsRead, useMediaQuery, useNotifications, useNow } from "@/hooks";
import ErrorMessage from "@/components/error-message";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/lib/api-error";
import { formatLastSeen } from "@/lib/dates";
import { cn } from "@/lib/utils";

const kindIcons: Record<NotificationKind, Icon> = {
  merchant: StorefrontIcon,
  card: CreditCardIcon,
  security: ShieldWarningIcon,
  stock: PackageIcon,
  system: HeartbeatIcon,
};

interface NotificationsBellInterface {
  // "sidebar": a round button beside the logo on desktop. "tab": a bottom-bar tab on phones.
  variant: "sidebar" | "tab";
}

// The bell and its panel. The list refreshes every 30 seconds; what was new is marked read when the
// panel closes, so the dots stay visible while you're reading.
export default function NotificationsBell({ variant }: NotificationsBellInterface) {
  // state
  const [isOpen, setIsOpen] = useState(false);

  // hooks
  const { data, isPending, isError, error, refetch } = useNotifications();
  const markRead = useMarkNotificationsRead();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const router = useRouter();

  // variables
  const unread = data?.unread_count ?? 0;
  const label = unread > 0 ? `Notifications, ${unread} new` : "Notifications";
  const ongoing = data?.items.filter((item) => item.ongoing) ?? [];
  const recent = data?.items.filter((item) => !item.ongoing) ?? [];

  // functions
  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open && unread > 0) markRead.mutate();
  };

  const handleOpenItem = (item: NotificationModel) => {
    handleOpenChange(false);
    router.push(item.href);
  };

  const badge =
    unread > 0 ? (
      <span
        className={cn(
          "absolute flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[11px] font-bold text-white tabular-nums",
          variant === "sidebar" ? "-top-1 -right-1" : "top-1.5 left-1/2 ml-1",
        )}
        aria-hidden="true"
      >
        {unread > 99 ? "99+" : unread}
      </span>
    ) : null;

  return (
    <>
      {variant === "sidebar" ? (
        <button
          type="button"
          onClick={() => handleOpenChange(true)}
          aria-label={label}
          className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-sidebar-accent-foreground transition-colors hover:text-sidebar-primary focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none"
        >
          <BellIcon size={22} weight={unread > 0 ? "fill" : "regular"} aria-hidden="true" />
          {badge}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => handleOpenChange(true)}
          aria-label={label}
          className="relative flex h-16 w-full flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <BellIcon size={22} weight={isOpen ? "fill" : "regular"} aria-hidden="true" />
          Alerts
          {badge}
        </button>
      )}

      <Drawer open={isOpen} onOpenChange={handleOpenChange} direction={isDesktop ? "right" : "bottom"}>
        <DrawerContent className="data-[vaul-drawer-direction=bottom]:max-h-[85dvh] data-[vaul-drawer-direction=right]:w-full data-[vaul-drawer-direction=right]:sm:max-w-md">
          <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 sm:p-5">
            <div>
              <DrawerTitle className="text-2xl font-extrabold tracking-tight">Notifications</DrawerTitle>
              <DrawerDescription>
                {unread > 0 ? `${unread} new since you last looked.` : "You're up to date."}
              </DrawerDescription>
            </div>

            {isPending && (
              <div className="flex flex-col gap-3" aria-busy="true" aria-label="Loading notifications">
                {[0, 1, 2, 3].map((item) => (
                  <Skeleton key={item} className="h-16 rounded-2xl" />
                ))}
              </div>
            )}

            {isError && (
              <ErrorMessage description={getErrorMessage(error, "We couldn't load notifications.")} onRetry={() => refetch()} />
            )}

            {ongoing.length > 0 && (
              <NotificationGroup title="Needs attention" items={ongoing} onOpenItem={handleOpenItem} isOngoing />
            )}

            {recent.length > 0 && <NotificationGroup title="Last 14 days" items={recent} onOpenItem={handleOpenItem} />}

            {data && data.items.length === 0 && (
              <div className="flex flex-col items-center gap-2 py-12 text-center">
                <BellIcon size={28} className="text-muted-foreground" aria-hidden="true" />
                <p className="font-medium">Nothing to report</p>
                <p className="text-sm text-muted-foreground">New shops, frozen cards and failed sign-ins will show up here.</p>
              </div>
            )}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}

interface NotificationGroupInterface {
  title: string;
  items: NotificationModel[];
  onOpenItem: (item: NotificationModel) => void;
  isOngoing?: boolean;
}

function NotificationGroup({ title, items, onOpenItem, isOngoing = false }: NotificationGroupInterface) {
  // hooks
  const now = useNow(30_000);

  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{title}</h3>
      <ul className="flex flex-col gap-1.5">
        {items.map((item) => {
          const IconComponent = kindIcons[item.kind] ?? BellIcon;

          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onOpenItem(item)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-2xl p-3 text-left transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                  isOngoing ? "bg-warning-soft hover:bg-warning-soft/70" : "hover:bg-muted",
                )}
              >
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-xl",
                    isOngoing ? "bg-card text-warning" : "bg-muted text-foreground",
                  )}
                >
                  <IconComponent size={18} weight="duotone" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="font-medium">{item.title}</span>
                    {!isOngoing && (
                      <span className="shrink-0 text-xs text-muted-foreground">{formatLastSeen(item.created_at, now)}</span>
                    )}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">{item.body}</span>
                </span>
                {item.unread && !isOngoing && (
                  <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" aria-label="New" role="img" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
