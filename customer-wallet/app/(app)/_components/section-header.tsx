import type { ReactNode } from "react";

interface SectionHeaderInterface {
  title: string;
  action?: ReactNode;
}

export default function SectionHeader({ title, action }: SectionHeaderInterface) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      {action}
    </div>
  );
}
