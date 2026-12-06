import {
  DotsThreeOutlineIcon,
  ClipboardTextIcon,
  HeartbeatIcon,
  ShieldWarningIcon,
  DeviceTabletIcon,
  SquaresFourIcon,
  StorefrontIcon,
  StickerIcon,
  UserIcon,
  type Icon,
} from "@phosphor-icons/react";

import { routes } from "@/routes";

export interface NavItem {
  href: string;
  label: string;
  icon: Icon;
}

// Desktop sidebar: every page.
export const navItems: NavItem[] = [
  { href: routes.overview, label: "Overview", icon: SquaresFourIcon },
  { href: routes.risk, label: "Risk", icon: ShieldWarningIcon },
  { href: routes.merchants, label: "Merchants", icon: StorefrontIcon },
  { href: routes.terminals, label: "Terminals", icon: DeviceTabletIcon },
  { href: routes.tokens, label: "Tokens", icon: StickerIcon },
  { href: routes.audit, label: "Audit logs", icon: ClipboardTextIcon },
  { href: routes.system, label: "System", icon: HeartbeatIcon },
  { href: routes.account, label: "Account", icon: UserIcon },
];

// Pages reached through "More" on phones (listed on the Account page there).
export const morePages: NavItem[] = navItems.filter((item) =>
  [routes.terminals, routes.tokens, routes.audit, routes.system].includes(item.href),
);

// Phone bottom bar: eight pages don't fit, so the last tab is "More".
export const bottomNavItems: (NavItem & { activeFor: string[] })[] = [
  { href: routes.overview, label: "Overview", icon: SquaresFourIcon, activeFor: [routes.overview] },
  { href: routes.risk, label: "Risk", icon: ShieldWarningIcon, activeFor: [routes.risk] },
  { href: routes.merchants, label: "Merchants", icon: StorefrontIcon, activeFor: [routes.merchants] },
  {
    href: routes.account,
    label: "More",
    icon: DotsThreeOutlineIcon,
    activeFor: [routes.account, ...morePages.map((item) => item.href)],
  },
];
