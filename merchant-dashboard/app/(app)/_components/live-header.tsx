"use client";

import { BroadcastIcon, WifiSlashIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";

import type { StreamStatus } from "@/models/tap";
import { formatLongDate } from "@/lib/dates";
import { useSession } from "@/hooks";
import Logo from "@/components/logo";

interface LiveHeaderInterface {
  status: StreamStatus;
}

export default function LiveHeader({ status }: LiveHeaderInterface) {
  // hooks
  const { data: session } = useSession();

  // variables
  const isLive = status === "live";
  // First name only; a signed-in person without a saved name gets a plain "Hi".
  const firstName = session?.full_name?.trim().split(/\s+/)[0];

  return (
    <header className="flex flex-col gap-6">
      {/* Phone only: logo + business. Desktop shows these in the sidebar. */}
      <div className="flex h-12 items-center justify-between lg:hidden">
        <Logo href="/" className="h-8" />
        <span className="text-sm font-medium text-muted-foreground">{session?.business_name}</span>
      </div>

      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            {firstName ? `Hi ${firstName}` : "Hi"}
          </h1>
          <p className="mt-1 text-muted-foreground">{formatLongDate(new Date())}</p>
        </div>

        {/* Connection status as plain text with an icon: no pill, no dot. */}
        <p role="status" className="flex items-center gap-2 text-sm font-medium">
          {isLive ? (
            <>
              <motion.span
                className="text-success"
                animate={{ opacity: [1, 0.35, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                <BroadcastIcon size={20} weight="bold" aria-hidden="true" />
              </motion.span>
              <span className="text-success">Receiving taps</span>
            </>
          ) : status === "connecting" ? (
            <span className="text-muted-foreground">Connecting…</span>
          ) : (
            <>
              <WifiSlashIcon size={20} weight="bold" className="text-warning" aria-hidden="true" />
              <span className="text-warning">Reconnecting</span>
            </>
          )}
        </p>
      </div>
    </header>
  );
}
