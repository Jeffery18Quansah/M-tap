"use client";

import { type ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";

import { useSession } from "@/hooks";
import { routes } from "@/routes";

import FullScreenLoader from "./full-screen-loader";

interface PayoutGuardInterface {
  children: ReactNode;
}

// Merchants must set up where their money goes (a Paystack subaccount) before using the dashboard.
// Sits inside AuthGuard, so a session always exists here.
export default function PayoutGuard({ children }: PayoutGuardInterface) {
  // hooks
  const { data: session } = useSession();

  // routes or navigation
  const router = useRouter();

  // variables
  const needsSetup = Boolean(session && !session.payout_account);

  // effect
  useEffect(() => {
    if (needsSetup) router.replace(routes.payoutSetup);
  }, [needsSetup, router]);

  if (needsSetup) {
    return <FullScreenLoader />;
  }

  return children;
}
