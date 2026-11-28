"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { CameraSlashIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";

import StateMessage from "@/components/state-message";
import StepHeading from "@/components/step-heading";
import { Button } from "@/components/ui/button";
import { uidFromQrText } from "@/lib/token";

type ScanStatus = "starting" | "scanning" | "denied" | "wrong-code";

const SCAN_INTERVAL_MS = 300;

interface QrScanStepInterface {
  onFound: (uid: string) => void;
  onManual: () => void;
}

export default function QrScanStep({ onFound, onManual }: QrScanStepInterface) {
  // state
  const [status, setStatus] = useState<ScanStatus>("starting");

  // hooks
  const videoRef = useRef<HTMLVideoElement>(null);
  // Lets the camera effect call the latest onFound without restarting the camera.
  const handleFound = useEffectEvent((uid: string) => onFound(uid));

  // variables
  // In-browser QR scanning needs the BarcodeDetector API (Chrome on Android). Safari doesn't have it.
  const isSupported = typeof window !== "undefined" && Boolean(window.BarcodeDetector);

  // effect
  useEffect(() => {
    if (!window.BarcodeDetector) return;

    const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
    let stream: MediaStream | null = null;
    let timer: number | undefined;
    let isStopped = false;

    const scheduleNextScan = () => {
      timer = window.setTimeout(scanFrame, SCAN_INTERVAL_MS);
    };

    const scanFrame = () => {
      const video = videoRef.current;
      if (isStopped || !video) return;

      detector
        .detect(video)
        .then((codes) => {
          if (isStopped) return;

          const text = codes[0]?.rawValue;
          const uid = text ? uidFromQrText(text) : null;

          if (uid) {
            handleFound(uid);
            return;
          }

          if (text) setStatus("wrong-code");
          scheduleNextScan();
        })
        .catch(scheduleNextScan);
    };

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" } })
      .then((mediaStream) => {
        if (isStopped) {
          mediaStream.getTracks().forEach((track) => track.stop());
          return;
        }

        stream = mediaStream;
        if (videoRef.current) videoRef.current.srcObject = mediaStream;
        setStatus("scanning");
        scanFrame();
      })
      .catch(() => setStatus("denied"));

    // Turn the camera off when leaving this step.
    return () => {
      isStopped = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  if (!isSupported || status === "denied") {
    return (
      <div className="rounded-[1.75rem] border bg-card">
        <StateMessage
          icon={<CameraSlashIcon size={24} aria-hidden="true" />}
          title={isSupported ? "Camera access is off" : "Scanning isn't available here"}
          description={
            isSupported
              ? "Allow camera access in your browser settings, or type the code instead."
              : "Open your phone's camera app and point it at the QR code. It will bring you straight back here."
          }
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
      <StepHeading title="Scan the QR code" description="Point your camera at the code on the packaging." />

      <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-black">
        <video ref={videoRef} autoPlay playsInline muted className="size-full object-cover" />

        {/* Viewfinder corners and a moving scan line */}
        <div className="pointer-events-none absolute inset-10">
          <span className="absolute top-0 left-0 size-9 rounded-tl-2xl border-t-4 border-l-4 border-primary" />
          <span className="absolute top-0 right-0 size-9 rounded-tr-2xl border-t-4 border-r-4 border-primary" />
          <span className="absolute bottom-0 left-0 size-9 rounded-bl-2xl border-b-4 border-l-4 border-primary" />
          <span className="absolute right-0 bottom-0 size-9 rounded-br-2xl border-r-4 border-b-4 border-primary" />
          {status === "scanning" && (
            <motion.span
              className="absolute inset-x-4 h-0.5 rounded-full bg-primary/80"
              initial={{ top: "8%" }}
              animate={{ top: "92%" }}
              transition={{ duration: 1.8, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
            />
          )}
        </div>
      </div>

      <p role="status" className="min-h-5 text-center text-sm text-muted-foreground">
        {status === "starting" && "Starting camera…"}
        {status === "wrong-code" && "That isn't an M-Tap code. Try the one on the card's packaging."}
      </p>

      <Button variant="ghost" size="lg" onClick={onManual}>
        Type the code instead
      </Button>
    </div>
  );
}
