import AuthGuard from "@/components/auth-guard";

// Full-screen flows (add a card, pay) that need a signed-in customer but not the app sidebar.
// AuthGuard renders in the browser only, so opt out of Next.js's dev-only instant-navigation check.
export const instant = false;

export default function FlowLayout({ children }: LayoutProps<"/">) {
  return <AuthGuard>{children}</AuthGuard>;
}
