"use client";

import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import Link from "next/link";

import { cn } from "@/lib/utils";

import NotificationsBell from "./notifications-bell";
import { bottomNavItems } from "./nav-items";

export default function BottomNav() {
  // routes or navigation
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden"
    >
      <ul className="mx-auto flex max-w-lg">
        {bottomNavItems.map((item, index) => {
          const isActive = item.activeFor.includes(pathname);
          const IconComponent = item.icon;

          return [
            // The bell sits just before "More".
            index === bottomNavItems.length - 1 && (
              <li key="notifications" className="flex-1">
                <NotificationsBell variant="tab" />
              </li>
            ),
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors",
                  isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="bottom-nav-indicator"
                    className="absolute top-0 h-1 w-10 rounded-b-full bg-primary"
                    transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  />
                )}
                <IconComponent size={22} weight={isActive ? "fill" : "regular"} aria-hidden="true" />
                {item.label}
              </Link>
            </li>,
          ];
        })}
      </ul>
    </nav>
  );
}
