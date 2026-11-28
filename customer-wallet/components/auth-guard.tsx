"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";

import { useSession } from "@/hooks";
import { routes } from "@/routes";

import FullScreenLoader from "./full-screen-loader";

interface AuthGuardInterface {
  children: ReactNode;
}

// Sends signed-out visitors to /login and brings them back to this page afterwards.
export default function AuthGuard({ children }: AuthGuardInterface) {
  // hooks
  const { data: session, isPending } = useSession();

  // routes or navigation
  const router = useRouter();

  // effect
  useEffect(() => {
    if (isPending || session) return;

    const next = window.location.pathname + window.location.search;
    router.replace(`${routes.login}?next=${encodeURIComponent(next)}`);
  }, [isPending, session, router]);

  if (!session) {
    return <FullScreenLoader />;
  }

  return children;
}
