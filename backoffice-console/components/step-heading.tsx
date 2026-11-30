import type { ReactNode } from "react";

interface StepHeadingInterface {
  title: string;
  description?: ReactNode;
}

export default function StepHeading({ title, description }: StepHeadingInterface) {
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      {description && <p className="mt-2 text-muted-foreground">{description}</p>}
    </div>
  );
}
