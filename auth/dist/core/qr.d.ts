//#region src/core/qr.d.ts
/** Error correction level: how much of the symbol can be damaged and still read (≈7 / 15 / 25 / 30 %). */
export type QrEcc = "L" | "M" | "Q" | "H";
/** The levels in the order of their table rows. */
export declare const QR_ECC_LEVELS: readonly QrEcc[];
/** An encoded symbol: `size × size` modules, `true` = dark. Read with {@link qrModule}. */
export interface QrMatrix {
  readonly version: number;
  readonly ecc: QrEcc;
  readonly mask: number;
  readonly size: number;
  /** Row-major dark flags, `size * size` long. */
  readonly modules: readonly boolean[];
}
/** Options for encoding a QR code: error correction level, smallest version, and whether to raise the level when it fits. */
export interface QrOptions {
  /**
   * Error correction level.
   * @default "M"
   */
  readonly ecc?: QrEcc;
  /**
   * Smallest version to use (1–40).
   * @default 1
   */
  readonly minVersion?: number;
  /**
   * Whether to raise the level while the data still fits the chosen version.
   * @default true
   */
  readonly boostEcc?: boolean;
}
/** Whether the module at (x, y) is dark; out of range reads as light (the quiet zone). */
export declare function qrModule(qr: QrMatrix, x: number, y: number): boolean;
/** UTF-8 bytes of a string, without TextEncoder so the core runs anywhere. */
export declare function utf8Bytes(text: string): number[];
/** Thrown when the data does not fit version 40 at the requested level. */
export declare class QrDataTooLong extends Error {
  readonly bytes: number;
  constructor(bytes: number);
}
/** Encodes `text` (UTF-8, byte mode) into a QR matrix. */
export declare function encodeQr(text: string, options?: QrOptions): QrMatrix;
/** An SVG path (`M x y h1 v1 h-1 z` per run) for the dark modules, offset by `margin` modules. */
export declare function qrPath(qr: QrMatrix, margin?: number): string;
//#endregion