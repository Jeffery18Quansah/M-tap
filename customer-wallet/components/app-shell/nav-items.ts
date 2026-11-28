import { CardsIcon, HouseIcon, ReceiptIcon, UserIcon, type Icon } from "@phosphor-icons/react";

import { routes } from "@/routes";

export interface NavItem {
  href: string;
  label: string;
  icon: Icon;
}

// Shared by the desktop sidebar and the phone bottom bar, so they never drift apart.
export const navItems: NavItem[] = [
  { href: routes.home, label: "Home", icon: HouseIcon },
  { href: routes.cards, label: "Cards", icon: CardsIcon },
  { href: routes.activity, label: "Activity", icon: ReceiptIcon },
  { href: routes.account, label: "Account", icon: UserIcon },
];
