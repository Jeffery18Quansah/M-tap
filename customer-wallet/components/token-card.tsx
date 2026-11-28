"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";

import type { TokenModel, TokenType } from "@/models/token";
import { maskUid, tokenTypeLabels } from "@/lib/token";
import { tokenStatusDisplay } from "@/lib/status";
import { cn } from "@/lib/utils";

import StatusText from "./status-text";

interface TypeLook {
  background: string;
  illustration: string;
  frozenIllustration: string;
}

const typeLooks: Record<TokenType, TypeLook> = {
  PVC_CARD: {
    background: "bg-success-soft",
    illustration: "/illustrations/wallet/card.svg",
    frozenIllustration: "/illustrations/wallet/freeze.svg",
  },
  PHYSICAL_TAG: {
    background: "bg-info-soft",
    illustration: "/illustrations/wallet/sticker.svg",
    frozenIllustration: "/illustrations/wallet/sticker-frozen.svg",
  },
  VIRTUAL_HCE: {
    background: "bg-accent",
    illustration: "/illustrations/wallet/phone.svg",
    frozenIllustration: "/illustrations/wallet/phone-frozen.svg",
  },
};

// Each kind of token gets its own soft colour and illustration.
// Frozen tokens show their own "in ice" picture; revoked ones are greyed out.
export function getTokenLook(token: TokenModel) {
  const look = typeLooks[token.token_type];

  if (token.status === "FROZEN") {
    return { background: "bg-muted", illustration: look.frozenIllustration, isMuted: false };
  }

  if (token.status === "REVOKED") {
    return { background: "bg-muted", illustration: look.illustration, isMuted: true };
  }

  return { ...look, isMuted: false };
}

interface TokenCardInterface {
  token: TokenModel;
  index: number;
  // Pass href to make the card a link, or onSelect to make it a button.
  href?: string;
  onSelect?: () => void;
}

export default function TokenCard({ token, index, href, onSelect }: TokenCardInterface) {
  // variables
  const look = getTokenLook(token);
  const cardClasses = cn(
    "relative flex h-48 w-full flex-col justify-between overflow-hidden rounded-[1.75rem] p-5 text-left transition-shadow hover:shadow-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
    look.background,
  );

  const content: ReactNode = (
    <>
      <div className="relative z-10">
        <h3 className="text-xl font-bold tracking-tight">{tokenTypeLabels[token.token_type]}</h3>
        <p className="text-sm text-foreground/60 tabular-nums">{maskUid(token.tag_uid)}</p>
      </div>

      <StatusText status={tokenStatusDisplay[token.status]} className="relative z-10" />

      <Image
        src={look.illustration}
        alt=""
        width={320}
        height={240}
        // The first row of cards is on screen straight away, so don't lazy-load it.
        loading={index < 3 ? "eager" : "lazy"}
        className={cn("pointer-events-none absolute -right-3 -bottom-2 w-44", look.isMuted && "opacity-40 grayscale")}
      />
    </>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.35, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      {href ? (
        <Link href={href} className={cardClasses}>
          {content}
        </Link>
      ) : (
        <button type="button" onClick={onSelect} className={cardClasses}>
          {content}
        </button>
      )}
    </motion.div>
  );
}
