"use client";

import { CameraSlashIcon, ContactlessPaymentIcon } from "@phosphor-icons/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { motion } from "motion/react";

import { createQrReader, uidFromScan } from "@/lib/qr-reader";
import { Button } from "@/components/ui/button";

const SCAN_INTERVAL_MS = 250;
// The same card held in view (or on the reader) keeps being read; ignore repeats for a moment.
const REPEAT_GAP_MS = 2500;

export type ScanMode = "qr" | "nfc";

interface CardScannerInterface {
  mode: ScanMode;
  // Called once per card read. Returns false when the card was already in the list.
  onFound: (uid: string) => boolean;
  onDone: () => void;
}

// Keeps reading until closed, so staff can scan or tap a whole box of cards in one go.
export default function CardScanner({ mode, onFound, onDone }: CardScannerInterface) {
  // state
  const [status, setStatus] = useState<"starting" | "ready" | "denied" | "error">("starting");
  const [lastRead, setLastRead] = useState<{ uid: string; isNew: boolean } | null>(null);
  const [count, setCount] = useState(0);

  // hooks
  const videoRef = useRef<HTMLVideoElement>(null);
  const recentRef = useRef(new Map<string, number>());
  const handleRead = useEffectEvent((uid: string) => {
    const now = Date.now();
    if (now - (recentRef.current.get(uid) ?? 0) < REPEAT_GAP_MS) return;
    recentRef.current.set(uid, now);

    const isNew = onFound(uid);
    setLastRead({ uid, isNew });
    if (isNew) {
      setCount((value) => value + 1);
      navigator.vibrate?.(60);
    }
  });

  // effect: camera
  useEffect(() => {
    if (mode !== "qr") return;

    const reader = createQrReader();
    let stream: MediaStream | null = null;
    let timer: number | undefined;
    let isStopped = false;

    const scanFrame = () => {
      const video = videoRef.current;
      if (isStopped || !video) return;

      reader
        .read(video)
        .then((text) => {
          const uid = text ? uidFromScan(text) : null;
          if (uid && !isStopped) handleRead(uid);
        })
        .catch(() => undefined)
        .finally(() => {
          if (!isStopped) timer = window.setTimeout(scanFrame, SCAN_INTERVAL_MS);
        });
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
        setStatus("ready");
        scanFrame();
      })
      .catch(() => setStatus("denied"));

    return () => {
      isStopped = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [mode]);

  // effect: NFC (opened from a button press, which Web NFC needs)
  useEffect(() => {
    if (mode !== "nfc" || !window.NDEFReader) return;

    const controller = new AbortController();
    const reader = new window.NDEFReader();

    reader.addEventListener(
      "reading",
      (event) => {
        const uid = uidFromScan((event as NDEFReadingEvent).serialNumber);
        if (uid) handleRead(uid);
      },
      { signal: controller.signal },
    );
    reader
      .scan({ signal: controller.signal })
      .then(() => setStatus("ready"))
      .catch(() => setStatus("error"));

    return () => controller.abort();
  }, [mode]);

  if (status === "denied" || status === "error") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl border p-6 text-center">
        <CameraSlashIcon size={24} className="text-muted-foreground" aria-hidden="true" />
        <p className="font-medium">{mode === "qr" ? "Camera access is off" : "NFC isn't available"}</p>
        <p className="text-sm text-muted-foreground">
          {mode === "qr"
            ? "Allow camera access for this site in your browser settings, then try again."
            : "Turn on NFC in your phone's settings, then try again. Tapping works in Chrome on Android."}
        </p>
        <Button variant="outline" onClick={onDone}>
          Close
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {mode === "qr" ? (
        <div className="relative aspect-video overflow-hidden rounded-3xl bg-black">
          <video ref={videoRef} autoPlay playsInline muted className="size-full object-cover" />
          <div className="pointer-events-none absolute inset-6 rounded-2xl border-2 border-primary/70" />
        </div>
      ) : (
        <div className="flex aspect-video items-center justify-center rounded-3xl bg-muted">
          <div className="relative flex size-28 items-center justify-center">
            {status === "ready" &&
              [0, 1].map((ring) => (
                <motion.span
                  key={ring}
                  className="absolute inset-0 rounded-full border-2 border-primary"
                  initial={{ scale: 0.8, opacity: 0.8 }}
                  animate={{ scale: 1.6, opacity: 0 }}
                  transition={{ duration: 2, repeat: Infinity, delay: ring, ease: "easeOut" }}
                />
              ))}
            <span className="relative flex size-28 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <ContactlessPaymentIcon size={48} weight="duotone" aria-hidden="true" />
            </span>
          </div>
        </div>
      )}

      <p role="status" aria-live="polite" className="min-h-5 text-center text-sm">
        {status === "starting" && <span className="text-muted-foreground">Starting…</span>}
        {status === "ready" && !lastRead && (
          <span className="text-muted-foreground">
            {mode === "qr" ? "Hold each card's QR code up to the camera." : "Hold each card to the back of the phone."}
          </span>
        )}
        {lastRead &&
          (lastRead.isNew ? (
            <span className="font-medium text-success">Added {lastRead.uid}</span>
          ) : (
            <span className="text-muted-foreground">{lastRead.uid} is already in the list</span>
          ))}
      </p>

      <Button variant="outline" onClick={onDone}>
        Done{count > 0 ? `: ${count} ${count === 1 ? "card" : "cards"} added to the list` : ""}
      </Button>
    </div>
  );
}
