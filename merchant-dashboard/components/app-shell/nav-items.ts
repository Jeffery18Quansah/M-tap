import { BroadcastIcon, ChartBarIcon, DeviceTabletIcon, UserIcon, type Icon } from "@phosphor-icons/react";

import { routes } from "@/routes";

export interface NavItem {
  href: string;
  label: string;
  icon: Icon;
}

// Shared by the desktop sidebar and the phone bottom bar, so they never drift apart.
export const navItems: NavItem[] = [
  { href: routes.live, label: "Live", icon: BroadcastIcon },
  { href: routes.terminals, label: "Terminals", icon: DeviceTabletIcon },
  { href: routes.reports, label: "Reports", icon: ChartBarIcon },
  { href: routes.account, label: "Account", icon: UserIcon },
];
