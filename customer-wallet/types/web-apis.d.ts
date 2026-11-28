// Minimal types for browser APIs that TypeScript's DOM library doesn't include yet.

// Shape Detection API: reads QR codes from the camera (Chrome on Android). Not in Safari or Firefox.
interface DetectedBarcode {
  rawValue: string;
}

interface BarcodeDetector {
  detect(source: CanvasImageSource): Promise<DetectedBarcode[]>;
}

// Web NFC: reads a card held to the phone (Chrome on Android only).
interface NDEFReadingEvent extends Event {
  serialNumber: string;
}

interface NDEFReader extends EventTarget {
  scan(options?: { signal?: AbortSignal }): Promise<void>;
}

interface Window {
  BarcodeDetector?: new (options: { formats: string[] }) => BarcodeDetector;
  NDEFReader?: new () => NDEFReader;
}
