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

// A packaging QR code holds the activation link (…/activate?uid=04A38CF2196880); a plain UID also works.
export function uidFromScan(text: string): string | null {
  let value = text.trim();
  try {
    value = new URL(value).searchParams.get("uid") ?? "";
  } catch {
    // Not a link: treat the text itself as the UID.
  }
  const uid = value.replace(/[^0-9a-f]/gi, "").toUpperCase();
  return /^[0-9A-F]{14}$/.test(uid) ? uid : null;
}
