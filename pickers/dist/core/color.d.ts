//#region src/core/color.d.ts
/** sRGB with alpha: channels 0–255, `a` 0–1. */
export interface Rgba {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly a: number;
}
/** Hue 0–360, saturation and value 0–100, alpha 0–1: the picker's working model. */
export interface Hsva {
  readonly h: number;
  readonly s: number;
  readonly v: number;
  readonly a: number;
}
/** Hue 0–360, saturation and lightness 0–100, alpha 0–1: the CSS `hsl()` model. */
export interface Hsla {
  readonly h: number;
  readonly s: number;
  readonly l: number;
  readonly a: number;
}
/** The three text formats the inputs can show and `formatColor` can write. */
export declare const COLOR_FORMATS: readonly ["hex", "rgb", "hsl"];
/** One of `COLOR_FORMATS`: a text format a color is shown or written in. */
export type ColorFormat = (typeof COLOR_FORMATS)[number];
/** WCAG 2 contrast thresholds: AA body text, AA large text / UI, AAA body text. */
export declare const WCAG_AA = 4.5;
/** WCAG 2 AA contrast threshold for large text and UI parts. */
export declare const WCAG_AA_LARGE = 3;
/** WCAG 2 AAA contrast threshold for body text. */
export declare const WCAG_AAA = 7;
/** Clamps `n` into `[min, max]`. */
export declare function clamp(n: number, min: number, max: number): number;
/** Parses `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa` (leading `#` optional), `rgb()`/`rgba()` and `hsl()`/`hsla()`; null when malformed. Out-of-range channels clamp. */
export declare function parseColor(input: string | null | undefined): Rgba | null;
/** RGB → HSV. A grey (no saturation) reports hue 0; callers that care keep their own hue. */
export declare function rgbaToHsva({ r, g, b, a }: Rgba): Hsva;
/** HSV → RGB with integer channels; hue 360 equals hue 0. */
export declare function hsvaToRgba({ h, s, v, a }: Hsva): Rgba;
/** HSV → HSL without going through RGB, so the hue survives. */
export declare function hsvaToHsla({ h, s, v, a }: Hsva): Hsla;
/** HSL → HSV without going through RGB, so the hue survives. */
export declare function hslaToHsva({ h, s, l, a }: Hsla): Hsva;
/** RGB → HSL (via HSV). */
export declare function rgbaToHsla(rgba: Rgba): Hsla;
/** HSL → RGB (via HSV). */
export declare function hslaToRgba(hsla: Hsla): Rgba;
/** Lowercase `#rrggbb`, or `#rrggbbaa` only when `a < 1`. */
export declare function formatHex({ r, g, b, a }: Rgba): string;
/** `rgb(r g b)`, or `rgb(r g b / a)` when not opaque (CSS Color 4 space syntax). */
export declare function formatRgb({ r, g, b, a }: Rgba): string;
/** `hsl(h s% l%)`, or with `/ a` when not opaque; numbers rounded to whole degrees and percents. */
export declare function formatHsl({ h, s, l, a }: Hsla): string;
/** Writes `rgba` in the chosen format. */
export declare function formatColor(rgba: Rgba, format: ColorFormat): string;
/** Any parseable colour string → canonical hex; null when it does not parse. */
export declare function normalizeHex(input: string | null | undefined): string | null;
/** `top` painted over `bottom` (alpha blending); the result is opaque when `bottom` is. */
export declare function compositeOver(top: Rgba, bottom: Rgba): Rgba;
/** WCAG relative luminance 0–1; a translucent colour is first composited over white. */
export declare function relativeLuminance(color: Rgba): number;
/** WCAG 2 contrast ratio between two colours, 1–21. */
export declare function contrastRatio(a: Rgba, b: Rgba): number;
/** Which of black or white reads better on `background`: for checkmarks on swatches and text on previews. */
export declare function readableOn(background: Rgba): "black" | "white";
//#endregion