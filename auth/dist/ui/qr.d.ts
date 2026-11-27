import { QrEcc } from "../core/qr.js";
import "../core/index.js";
//#region src/ui/qr.d.ts
/** Quiet zone, in modules (the standard asks for 4). */
export declare const QR_QUIET_ZONE = 4;
export interface QrCodeProps {
  /** The text to encode, such as an `otpauth://` URI. */
  readonly value: string;
  /**
   * Rendered size in px.
   * @default 168
   */
  readonly size?: number;
  /**
   * Error correction level: higher levels survive more damage but need more modules.
   * @default "M"
   */
  readonly ecc?: QrEcc;
  /**
   * Light border around the code, in modules (`QR_QUIET_ZONE`).
   * @default 4
   */
  readonly margin?: number;
  /**
   * Accessible name.
   * @default "QR code"
   */
  readonly label?: string;
  /** Classes for the `<svg>`. */
  readonly className?: string;
}
/** A QR code drawn as one SVG path in `currentColor` on a white plate, so scanners read it in dark mode too. */
export declare function QrCode({ value, size, ecc, margin, label, className }: QrCodeProps): import("react/jsx-runtime").JSX.Element;
//#endregion