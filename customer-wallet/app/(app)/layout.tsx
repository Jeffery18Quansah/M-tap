import AppShell from "@/components/app-shell/app-shell";
import AuthGuard from "@/components/auth-guard";

// AuthGuard checks the session from the browser (GET /customer/me with the HttpOnly cookies),
// so opt out of Next.js's dev-only instant-navigation check.
export const instant = false;

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <AuthGuard>
      <AppShell>{children}</AppShell>
    </AuthGuard>
  );
}
