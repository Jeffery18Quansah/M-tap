"use client";

import { ContactlessPaymentIcon, WifiSlashIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

import { isValidUid, normaliseUid } from "@/lib/token";
import StateMessage from "@/components/state-message";
import StepHeading from "@/components/step-heading";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type NfcStatus = "idle" | "scanning" | "error";

interface NfcScanStepInterface {
  onFound: (uid: string) => void;
  onManual: () => void;
}

export default function NfcScanStep({ onFound, onManual }: NfcScanStepInterface) {
  // state
  const [status, setStatus] = useState<NfcStatus>("idle");

  // hooks
  const abortRef = useRef<AbortController | null>(null);

  // variables
  // Web NFC only exists in Chrome on Android.
  const isSupported = typeof window !== "undefined" && Boolean(window.NDEFReader);
  const isScanning = status === "scanning";

  // effect
  // Stop listening for cards when leaving this step.
  useEffect(() => () => abortRef.current?.abort(), []);

  // functions
  // Must start from a button press: browsers only allow NFC scans after a user gesture.
  const startScan = () => {
    if (!window.NDEFReader) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const reader = new window.NDEFReader();

    reader.addEventListener(
      "reading",
      (event) => {
        const uid = normaliseUid((event as NDEFReadingEvent).serialNumber);

        if (isValidUid(uid)) {
          controller.abort();
          onFound(uid);
        } else {
          setStatus("error");
        }
      },
      { signal: controller.signal },
    );

    reader
      .scan({ signal: controller.signal })
      .then(() => setStatus("scanning"))
      .catch(() => setStatus("error"));
  };

  if (!isSupported) {
    return (
      <div className="rounded-[1.75rem] border bg-card">
        <StateMessage
          icon={<WifiSlashIcon size={24} aria-hidden="true" />}
          title="Tapping isn't available here"
          description="It works in Chrome on Android phones with NFC turned on. You can scan the QR code or type the code instead."
          action={
            <Button variant="outline" className="rounded-full" onClick={onManual}>
              Type the code instead
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <StepHeading title="Tap your card" description="Hold it flat against the back of your phone, near the top." />

      <div className="flex aspect-[4/3] items-center justify-center">
        <div className="relative flex size-44 items-center justify-center">
          {isScanning &&
            [0, 1].map((ring) => (
              <motion.span
                key={ring}
                className="absolute inset-0 rounded-full border-2 border-primary"
                initial={{ scale: 0.8, opacity: 0.8 }}
                animate={{ scale: 1.6, opacity: 0 }}
                transition={{ duration: 2, repeat: Infinity, delay: ring, ease: "easeOut" }}
              />
            ))}
          <span
            className={cn(
              "relative flex size-44 items-center justify-center rounded-full transition-colors",
              isScanning ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground",
            )}
          >
            <ContactlessPaymentIcon size={72} weight="duotone" aria-hidden="true" />
          </span>
        </div>
      </div>

      <p role="status" className="min-h-5 text-center text-sm text-muted-foreground">
        {isScanning && "Ready. Hold your card to the phone…"}
        {status === "error" && (
          <span className="text-destructive">We couldn&apos;t read that card. Check NFC is on and try again.</span>
        )}
      </p>

      {!isScanning && (
        <Button size="lg" onClick={startScan}>
          {status === "error" ? "Try again" : "Start scanning"}
        </Button>
      )}
      <Button variant="ghost" size="lg" onClick={onManual}>
        Type the code instead
      </Button>
    </div>
  );
}
