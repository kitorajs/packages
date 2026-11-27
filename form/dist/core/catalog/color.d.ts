//#region src/core/catalog/color.d.ts
/** Canonical colour value: `#rrggbb`, lowercase. */
export declare const HEX_COLOR_RE: RegExp;
/** WCAG 2.x AA minimum contrast for normal text — the threshold the field warns below. */
export declare const WCAG_AA_NORMAL = 4.5;
/** WCAG 2.x AA minimum for large text (≥ 24px, or ≥ 18.66px bold). */
export declare const WCAG_AA_LARGE = 3;
/** Channels of an sRGB colour, each 0–255. */
export interface Rgb {
  r: number;
  g: number;
  b: number;
}
/** Black and white, the two text colours {@link readableTextOn} chooses between. */
export declare const BLACK = "#000000";
/** White as a hex colour, the light text colour {@link readableTextOn} picks on dark backgrounds. */
export declare const WHITE = "#ffffff";
/**
 * Parse what a person may type or paste into canonical `#rrggbb`:
 * `#rgb`, `#rrggbb`, `rrggbb` (no hash), `rgb(r, g, b)` and `rgb(r g b)`
 * (channels 0–255). Case and surrounding space are ignored. `null` when the
 * text is none of these — the field keeps the draft and shows the error.
 */
export declare function parseColor(input: unknown): string | null;
/** `#rrggbb` → channels; `null` for a non-canonical string. */
export declare function hexToRgb(hex: string): Rgb | null;
/** Channels → canonical `#rrggbb` (channels are rounded and clamped to 0–255). */
export declare function rgbToHex({ r, g, b }: Rgb): string;
/** `rgb(r g b)` text for display next to the hex value. */
export declare function formatRgb(hex: string): string;
/** WCAG relative luminance of a colour (0 black – 1 white); `null` when unparseable. */
export declare function relativeLuminance(hex: string): number | null;
/** WCAG contrast ratio of two colours (1–21); `null` when either is unparseable. */
export declare function contrastRatio(a: string, b: string): number | null;
/** Black or white, whichever contrasts more with `background` — the preview's text colour. */
export declare function readableTextOn(background: string): typeof BLACK | typeof WHITE;
//#endregion