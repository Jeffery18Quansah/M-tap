"use client";

import { HourglassMediumIcon, WarningCircleIcon } from "@phosphor-icons/react";

import { supportMailto, supportPhone } from "@/lib/site";
import { useSession } from "@/hooks";

// Shops that signed up themselves can't take payments until M-Tap has checked their details.
export default function ReviewBanner() {
  // hooks
  const { data: session } = useSession();

  // variables
  const status = session?.merchant_status;
  const reviewMail = supportMailto("review", session?.business_name);

  if (status === "PENDING_KYC") {
    return (
      <div role="status" className="flex items-start gap-3 border-b bg-accent px-5 py-4 text-sm text-accent-foreground sm:px-8 lg:px-10">
        <HourglassMediumIcon size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
        <p>
          <span className="font-semibold">We&apos;re checking your details.</span> You can look around and set up your
          payouts now; you can take payments once we&apos;ve approved your shop. Questions? Call{" "}
          <a href={supportPhone.href} className="font-semibold underline underline-offset-2">
            {supportPhone.display}
          </a>{" "}
          or{" "}
          <a href={reviewMail} className="font-semibold underline underline-offset-2">
            email us
          </a>
          .
        </p>
      </div>
    );
  }

  if (status === "KYC_REJECTED") {
    return (
      <div role="alert" className="flex items-start gap-3 border-b bg-destructive/10 px-5 py-4 text-sm sm:px-8 lg:px-10">
        <WarningCircleIcon size={20} className="mt-0.5 shrink-0 text-destructive" aria-hidden="true" />
        <p>
          <span className="font-semibold">We couldn&apos;t approve your shop yet.</span> Call us on{" "}
          <a href={supportPhone.href} className="font-semibold underline underline-offset-2">
            {supportPhone.display}
          </a>{" "}
          or{" "}
          <a href={reviewMail} className="font-semibold underline underline-offset-2">
            email us
          </a>{" "}
          and we&apos;ll help you sort it out.
        </p>
      </div>
    );
  }

  return null;
}
