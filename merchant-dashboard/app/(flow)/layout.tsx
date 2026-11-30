import AuthGuard from "@/components/auth-guard";

// Full-screen flows (payout setup) that need a signed-in merchant but not the app sidebar.
// AuthGuard renders in the browser only, so opt out of Next.js's dev-only instant-navigation check.
export const instant = false;

export default function FlowLayout({ children }: LayoutProps<"/">) {
  return <AuthGuard>{children}</AuthGuard>;
}
