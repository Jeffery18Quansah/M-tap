import AppShell from "@/components/app-shell/app-shell";
import PayoutGuard from "@/components/payout-guard";
import AuthGuard from "@/components/auth-guard";

// AuthGuard checks the session in the browser (GET /merchant/me with the HttpOnly cookies),
// so opt out of Next.js's dev-only instant-navigation check.
export const instant = false;

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <AuthGuard>
      <PayoutGuard>
        <AppShell>{children}</AppShell>
      </PayoutGuard>
    </AuthGuard>
  );
}
