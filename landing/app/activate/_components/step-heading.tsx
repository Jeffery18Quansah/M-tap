import type { ReactNode } from "react";

interface StepHeadingInterface {
  title: string;
  description?: ReactNode;
}

export default function StepHeading({ title, description }: StepHeadingInterface) {
  return (
    <div>
      <h1 className="text-3xl leading-tight font-semibold tracking-[-0.01em] text-black sm:text-4xl">{title}</h1>
      {description && <p className="mt-3 text-base leading-7 text-neutral-600">{description}</p>}
    </div>
  );
}
