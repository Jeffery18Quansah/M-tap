import jsQR from "jsqr";

export interface QrReader {
  // Reads a QR code from the current video frame. Resolves to its text, or null when there's none.
  read(video: HTMLVideoElement): Promise<string | null>;
}

// The camera works in any browser on a secure (https) page.
export function canUseCamera(): boolean {
  return typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
}

// Uses the browser's built-in BarcodeDetector where there is one (Chrome on Android), and otherwise
// decodes frames with jsQR, so scanning also works in Safari on iPhone and in Firefox.
export function createQrReader(): QrReader {
  if (window.BarcodeDetector) {
    const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
    return {
      read: (video) => detector.detect(video).then((codes) => codes[0]?.rawValue ?? null),
    };
  }

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });

  return {
    read: async (video) => {
      const { videoWidth: width, videoHeight: height } = video;
      if (!context || !width || !height) return null;

      // Smaller frames decode faster and a QR code at arm's length is still readable.
      const scale = Math.min(1, 640 / Math.max(width, height));
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      const image = context.getImageData(0, 0, canvas.width, canvas.height);
      return jsQR(image.data, image.width, image.height, { inversionAttempts: "dontInvert" })?.data ?? null;
    },
  };
}

// Card IDs are 7 bytes: 14 letters and numbers (0-9, A-F). Readers may add colons or spaces.
export function normaliseUid(value: string): string {
  return value.replace(/[^a-fA-F0-9]/g, "").toUpperCase();
}

// Packaging QR codes hold a link like https://mtap.boronlabs.app/activate?uid=04A38CF2196880
export function uidFromQrText(text: string): string | null {
  try {
    const uid = normaliseUid(new URL(text).searchParams.get("uid") ?? "");
    return uid.length === 14 ? uid : null;
  } catch {
    return null;
  }
}
