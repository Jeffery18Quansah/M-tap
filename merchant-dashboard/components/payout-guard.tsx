"use client";

import { type ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";

import { isOwner } from "@/models/merchant";
import { useSession } from "@/hooks";
import { routes } from "@/routes";

import FullScreenLoader from "./full-screen-loader";

interface PayoutGuardInterface {
  children: ReactNode;
}

// The owner must set up where the money goes (a Paystack subaccount) before using the dashboard.
// Managers and cashiers can't do that, so they carry on to the dashboard instead of a dead end.
// Sits inside AuthGuard, so a session always exists here.
export default function PayoutGuard({ children }: PayoutGuardInterface) {
  // hooks
  const { data: session } = useSession();

  // routes or navigation
  const router = useRouter();

  // variables
  const needsSetup = Boolean(session && !session.payout_account && isOwner(session.role));

  // effect
  useEffect(() => {
    if (needsSetup) router.replace(routes.payoutSetup);
  }, [needsSetup, router]);

  if (needsSetup) {
    return <FullScreenLoader />;
  }

  return children;
}
