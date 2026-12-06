"use client";

import { usePathname, useRouter } from "next/navigation";
import { SignOutIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";
import Link from "next/link";

import Logo from "@/components/logo";
import { useSession, useSignOut } from "@/hooks";
import { routes } from "@/routes";
import { cn } from "@/lib/utils";

import { navItems } from "./nav-items";

export default function Sidebar() {
  // hooks
  const { data: session } = useSession();
  const signOut = useSignOut();

  // routes or navigation
  const pathname = usePathname();
  const router = useRouter();

  return (
    <aside className="hidden w-64 shrink-0 flex-col bg-sidebar px-5 py-8 text-sidebar-foreground border-r border-sidebar-border lg:flex">
      <Logo href="/" className="ml-3 h-9" />

      {/* Whose till this is, so a shared counter tablet is never ambiguous. */}
      {session && (
        <div className="mx-3 mt-8 border-t border-sidebar-border pt-6">
          <p className="font-heading text-lg font-bold text-sidebar-accent-foreground">{session.business_name}</p>
          <p className="text-sm">{session.merchant_code}</p>
        </div>
      )}

      <nav aria-label="Main" className="mt-8 flex-1">
        <ul className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const IconComponent = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative flex h-12 items-center gap-3 rounded-2xl px-4 font-medium transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none",
                    isActive ? "text-sidebar-primary" : "hover:text-sidebar-accent-foreground",
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-indicator"
                      className="absolute inset-0 rounded-2xl bg-sidebar-accent"
                      transition={{ type: "spring", stiffness: 500, damping: 40 }}
                    />
                  )}
                  <IconComponent size={22} weight={isActive ? "fill" : "regular"} className="relative" aria-hidden="true" />
                  <span className="relative">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <button
        type="button"
        onClick={() => signOut.mutate(undefined, { onSettled: () => router.replace(routes.login) })}
        disabled={signOut.isPending}
        className="flex h-12 items-center gap-3 rounded-2xl px-4 font-medium transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none"
      >
        <SignOutIcon size={22} aria-hidden="true" />
        Sign out
      </button>
    </aside>
  );
}
