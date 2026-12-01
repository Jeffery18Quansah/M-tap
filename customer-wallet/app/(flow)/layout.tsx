// Full-screen flows (link a tag, pay) without the app sidebar. Linking works signed out too
// (that's how first-time customers get in), so sign-in is checked per page instead of here.
export default function FlowLayout({ children }: LayoutProps<"/">) {
  return children;
}
