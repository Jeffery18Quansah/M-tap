import type { Metadata } from "next";

import RegisterFlow from "./_components/register-flow";

export const metadata: Metadata = {
  title: "Register your shop",
};

export default function RegisterPage() {
  return <RegisterFlow />;
}
