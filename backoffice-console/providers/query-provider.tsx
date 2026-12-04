"use client";

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { type ReactNode, useState } from "react";

import { sessionQueryKey } from "@/hooks/use-session";
import { isUnauthorized } from "@/lib/http";

interface QueryProviderInterface {
  children: ReactNode;
}

export default function QueryProvider({ children }: QueryProviderInterface) {
  // state
  // useState keeps one QueryClient per browser tab instead of a new one on every render.
  const [queryClient] = useState(() => {
    const client: QueryClient = new QueryClient({
      // A 401 that survived the token refresh means the session is over: clearing it sends AuthGuard to /login.
      queryCache: new QueryCache({
        onError: (error) => {
          if (isUnauthorized(error)) client.setQueryData(sessionQueryKey, null);
        },
      }),
      // Same for actions (unfreeze, rotate a key…), except the sign-in steps, whose 401 means a wrong password or code.
      mutationCache: new MutationCache({
        onError: (error, _variables, _context, mutation) => {
          const isSignIn = mutation.options.mutationKey?.[0] === "sign-in";
          if (isUnauthorized(error) && !isSignIn) client.setQueryData(sessionQueryKey, null);
        },
      }),
      defaultOptions: {
        queries: {
          staleTime: 60 * 1000,
          // Don't retry a request the backend has refused; it won't change its mind.
          retry: (failureCount, error) => failureCount < 1 && !isUnauthorized(error),
        },
      },
    });
    return client;
  });

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
