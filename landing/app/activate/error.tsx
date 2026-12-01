"use client";

import { AlertCircle, RotateCcw } from "lucide-react";
import { useEffect } from "react";

interface ActivateErrorInterface {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ActivateError({ error, reset }: ActivateErrorInterface) {
  // effect
  // Keeps the details in the browser console for debugging; the customer sees a plain message.
  useEffect(() => {
    console.error("Activation route error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-white p-6">
      <div className="w-full max-w-md text-center">
        <span className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-state-danger-soft text-state-danger">
          <AlertCircle className="size-7" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-semibold text-black">Something went wrong</h1>
        <p className="mt-2 text-sm leading-6 text-neutral-600">This page didn&apos;t load properly. Please try again.</p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-black px-7 text-sm font-semibold text-white hover:bg-neutral-800 focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Try again
        </button>
      </div>
    </div>
  );
}
