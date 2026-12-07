import Link from "next/link";

import { MtapLogo } from "@/components/brand/mtap-logo";
import { appLinks } from "@/lib/app-links";
import { company } from "@/lib/company";
import { contactMailto } from "@/lib/contact";

// Internal links use Link; the Wallet and Merchant Dashboard are separate sites, so they use <a>.
const columns = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: "/#how-it-works", isExternal: false },
      { label: "Security", href: "/#security", isExternal: false },
      { label: "For shops", href: "/#for-business", isExternal: false },
      { label: "Pricing", href: "/pricing", isExternal: false },
      { label: "FAQ", href: "/#faq", isExternal: false },
    ],
  },
  {
    title: "Apps",
    links: [
      { label: "Activate a card", href: appLinks.activate, isExternal: false },
      { label: "M-Tap Wallet", href: appLinks.wallet, isExternal: true },
      { label: "Merchant dashboard", href: appLinks.merchant, isExternal: true },
    ],
  },
  {
    title: "Contact",
    links: [
      { label: `Call us: ${company.phoneDisplay}`, href: appLinks.contactPhone, isExternal: true },
      { label: company.email, href: contactMailto("general"), isExternal: true },
      { label: "Request a pod", href: contactMailto("pod"), isExternal: true },
      { label: "Help with a card", href: contactMailto("card"), isExternal: true },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms of use", href: "/terms", isExternal: false },
      { label: "Privacy policy", href: "/privacy", isExternal: false },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-neutral-100 bg-white">
      <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.2fr_2fr]">
        <div>
          <MtapLogo height={32} />
          <p className="mt-4 max-w-[260px] text-sm leading-6 text-neutral-500">
            One small tap. A simpler way to pay. Built in Ghana by Boron Labs.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="text-sm font-semibold text-black">{column.title}</p>
              <ul className="mt-4 flex flex-col gap-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.isExternal ? (
                      <a href={link.href} className="text-sm [overflow-wrap:anywhere] text-neutral-600 transition-colors hover:text-black">
                        {link.label}
                      </a>
                    ) : (
                      <Link href={link.href} className="text-sm text-neutral-600 transition-colors hover:text-black">
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="border-t border-neutral-100">
        <p className="mx-auto max-w-[1200px] px-5 py-6 text-xs text-neutral-500 sm:px-8">
          © {new Date().getFullYear()} Boron Labs Technologies Ltd. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
