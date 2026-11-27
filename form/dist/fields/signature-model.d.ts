//#region src/fields/signature-model.d.ts
/** Pad size in pad units (= CSS pixels at full width); stroke points are stored in these units. */
export declare const SIGNATURE_PAD_WIDTH = 420;
/** Pad height in pad units. */
export declare const SIGNATURE_PAD_HEIGHT = 120;
/** Pen width in pad units. */
export declare const SIGNATURE_STROKE_WIDTH = 2;
/** Stored formats. Canonical list. */
export declare const SIGNATURE_FORMATS: readonly ["png", "strokes"];
/** `png` — a data URL string; `strokes` — `SignatureStroke[]`. */
export type SignatureFormat = (typeof SIGNATURE_FORMATS)[number];
/** One sampled pointer position, in pad units. */
export interface SignaturePoint {
  x: number;
  y: number;
}
/** One pen-down → pen-up stroke. */
export interface SignatureStroke {
  points: SignaturePoint[];
}
/** Is `v` a stroke list (the `strokes` format)? Malformed input is rejected, never half-read. */
export declare function isSignatureStrokes(v: unknown): v is SignatureStroke[];
//#endregion