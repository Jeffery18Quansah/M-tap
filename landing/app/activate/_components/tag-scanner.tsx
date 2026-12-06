"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { motion } from "motion/react";
import { CameraOff, Nfc } from "lucide-react";

import { createQrReader, normaliseUid, uidFromQrText } from "@/lib/qr-reader";

import { ghostButton } from "./styles";

const SCAN_INTERVAL_MS = 300;

interface ScannerInterface {
  onFound: (uid: string) => void;
  onCancel: () => void;
}

// Reads the QR code on the packaging with the phone's camera.
export function QrScanner({ onFound, onCancel }: ScannerInterface) {
  // state
  const [status, setStatus] = useState<"starting" | "scanning" | "denied" | "wrong-code">("starting");

  // hooks
  const videoRef = useRef<HTMLVideoElement>(null);
  // Lets the camera effect call the latest onFound without restarting the camera.
  const handleFound = useEffectEvent((uid: string) => onFound(uid));

  // effect
  useEffect(() => {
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
          if (isStopped) return;

          const uid = text ? uidFromQrText(text) : null;
          if (uid) {
            handleFound(uid);
            return;
          }

          if (text) setStatus("wrong-code");
          timer = window.setTimeout(scanFrame, SCAN_INTERVAL_MS);
        })
        .catch(() => {
          timer = window.setTimeout(scanFrame, SCAN_INTERVAL_MS);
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
        setStatus("scanning");
        scanFrame();
      })
      .catch(() => setStatus("denied"));

    // Turn the camera off when the scanner closes.
    return () => {
      isStopped = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  if (status === "denied") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl border border-neutral-200 p-6 text-center">
        <CameraOff className="size-6 text-neutral-500" aria-hidden="true" />
        <p className="font-semibold text-black">Camera access is off</p>
        <p className="text-sm text-neutral-600">Allow camera access in your browser settings, or type the ID instead.</p>
        <button type="button" onClick={onCancel} className={ghostButton}>
          Type the ID instead
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-black">
        <video ref={videoRef} autoPlay playsInline muted className="size-full object-cover" />

        {/* Viewfinder corners and a moving scan line */}
        <div className="pointer-events-none absolute inset-10">
          <span className="absolute top-0 left-0 size-9 rounded-tl-2xl border-t-4 border-l-4 border-brand-yellow" />
          <span className="absolute top-0 right-0 size-9 rounded-tr-2xl border-t-4 border-r-4 border-brand-yellow" />
          <span className="absolute bottom-0 left-0 size-9 rounded-bl-2xl border-b-4 border-l-4 border-brand-yellow" />
          <span className="absolute right-0 bottom-0 size-9 rounded-br-2xl border-r-4 border-b-4 border-brand-yellow" />
          {status !== "starting" && (
            <motion.span
              className="absolute inset-x-4 h-0.5 rounded-full bg-brand-yellow/80"
              initial={{ top: "8%" }}
              animate={{ top: "92%" }}
              transition={{ duration: 1.8, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
            />
          )}
        </div>
      </div>

      <p role="status" className="min-h-5 text-center text-sm text-neutral-600">
        {status === "starting" && "Starting camera…"}
        {status === "scanning" && "Point your camera at the QR code on the packaging."}
        {status === "wrong-code" && "That isn't an M-Tap code. Try the one on the card's packaging."}
      </p>

      <button type="button" onClick={onCancel} className={ghostButton}>
        Cancel
      </button>
    </div>
  );
}

// Reads the card's ID when it is held to the phone (Web NFC: Chrome on Android).
export function NfcScanner({ onFound, onCancel }: ScannerInterface) {
  // state
  const [status, setStatus] = useState<"starting" | "scanning" | "error">("starting");

  // hooks
  const handleFound = useEffectEvent((uid: string) => onFound(uid));

  // effect
  // Opened from a button press, which Web NFC needs before it will scan.
  useEffect(() => {
    if (!window.NDEFReader) return;

    const controller = new AbortController();
    const reader = new window.NDEFReader();

    reader.addEventListener(
      "reading",
      (event) => {
        const uid = normaliseUid((event as NDEFReadingEvent).serialNumber);
        if (uid.length === 14) {
          controller.abort();
          handleFound(uid);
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

    return () => controller.abort();
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex aspect-[4/3] items-center justify-center rounded-[2rem] bg-[#FFF6D6]">
        <div className="relative flex size-36 items-center justify-center">
          {status === "scanning" &&
            [0, 1].map((ring) => (
              <motion.span
                key={ring}
                className="absolute inset-0 rounded-full border-2 border-black/40"
                initial={{ scale: 0.8, opacity: 0.8 }}
                animate={{ scale: 1.6, opacity: 0 }}
                transition={{ duration: 2, repeat: Infinity, delay: ring, ease: "easeOut" }}
              />
            ))}
          <span className="relative flex size-36 items-center justify-center rounded-full bg-brand-yellow text-black">
            <Nfc className="size-14" aria-hidden="true" />
          </span>
        </div>
      </div>

      <p role="status" className="min-h-5 text-center text-sm text-neutral-600">
        {status === "starting" && "Getting ready…"}
        {status === "scanning" && "Hold your card flat against the back of your phone, near the top."}
        {status === "error" && (
          <span className="text-state-danger">We couldn&apos;t read that card. Check NFC is on and try again.</span>
        )}
      </p>

      <button type="button" onClick={onCancel} className={ghostButton}>
        Cancel
      </button>
    </div>
  );
}
