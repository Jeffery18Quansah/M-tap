"use client";

import { ArrowClockwiseIcon, WarningCircleIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";

import StateMessage from "./state-message";

interface ErrorMessageInterface {
  title?: string;
  description: string;
  onRetry: () => void;
}

export default function ErrorMessage({ title = "Something went wrong", description, onRetry }: ErrorMessageInterface) {
  return (
    <StateMessage
      icon={<WarningCircleIcon size={24} aria-hidden="true" />}
      title={title}
      description={description}
      action={
        <Button variant="outline" className="rounded-full" onClick={onRetry}>
          <ArrowClockwiseIcon data-icon="inline-start" />
          Try again
        </Button>
      }
    />
  );
}
