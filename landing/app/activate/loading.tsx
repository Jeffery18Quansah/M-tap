import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="size-8 animate-spin text-black" aria-hidden="true" />
        <p className="text-sm font-medium text-neutral-500">Loading…</p>
      </div>
    </div>
  );
}
