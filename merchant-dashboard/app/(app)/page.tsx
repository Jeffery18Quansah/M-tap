import LiveView from "./_components/live-view";

// Rendered in the browser only by AuthGuard; see app/(app)/layout.tsx.
export const instant = false;

export default function LivePage() {
  return <LiveView />;
}
