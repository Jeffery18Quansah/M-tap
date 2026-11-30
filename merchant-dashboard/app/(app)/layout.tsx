import AppShell from "@/components/app-shell/app-shell";
import PayoutGuard from "@/components/payout-guard";
import AuthGuard from "@/components/auth-guard";

// AuthGuard only renders these pages in the browser (the mock session lives there),
// so opt out of Next.js's dev-only instant-navigation check. Revisit with real cookie auth.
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
