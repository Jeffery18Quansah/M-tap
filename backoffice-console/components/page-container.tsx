import type { ReactNode } from "react";

interface PageContainerInterface {
  children: ReactNode;
}

// The same page padding on every console page.
export default function PageContainer({ children }: PageContainerInterface) {
  return <div className="flex flex-col gap-8 px-5 pt-6 pb-10 sm:px-8 lg:px-10 lg:pt-10">{children}</div>;
}
