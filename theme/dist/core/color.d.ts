//#region src/core/color.d.ts
/** A colour in OKLCH. `l` 0–1, `c` ≥ 0 (≈0.37 is the sRGB maximum), `h` degrees 0–360, `alpha` 0–1. */
export interface Oklch {
  readonly l: number;
  readonly c: number;
  readonly h: number;
  readonly alpha?: number;
}
/** A colour in gamma-encoded sRGB, each channel 0–1 (values outside mean out of gamut). */
export interface Rgb {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly alpha?: number;
}
/** OKLCH → gamma sRGB, unclamped (check {@link inGamut} or use {@link toGamut}). */
export declare function oklchToRgb(color: Oklch): Rgb;
/** Gamma sRGB → OKLCH. A grey keeps hue 0. */
export declare function rgbToOklch(color: Rgb): Oklch;
/** True when every sRGB channel of the colour is displayable. */
export declare function inGamut(color: Oklch): boolean;
/**
 * The colour brought into sRGB by lowering chroma only (lightness and hue are what a designer picks,
 * so they stay; CSS Color 4's gamut mapping makes the same choice).
 */
export declare function toGamut(color: Oklch): Oklch;
/**
 * WCAG 2 relative luminance of a colour as a browser paints it on an sRGB screen: out-of-gamut
 * channels are clipped and rounded to 8 bits, which is what Chrome and Safari do with an `oklch()` too vivid for sRGB (so a
 * ratio here matches the hex a colour picker reads off the page, and the src/styles.css comments).
 */
export declare function luminance(color: Oklch): number;
/** A translucent colour painted over an opaque backdrop, as the eye sees it (composited in sRGB like browsers do). */
export declare function composite(color: Oklch, backdrop: Oklch): Oklch;
/** CSS `oklch()` text, rounded the way src/styles.css writes it (`oklch(0.47 0.16 162)`, alpha as `/ 35%`). */
export declare function formatOklch(color: Oklch): string;
/** `#rrggbb` as an sRGB screen shows it (channels clipped, like {@link luminance}); alpha is dropped. */
export declare function formatHex(color: Oklch): string;
/** Parses `#rgb`, `#rrggbb(aa)`, `rgb()/rgba()` and `oklch()` text; `null` for anything else. */
export declare function parseColor(input: string): Oklch | null;
/** A copy of `color` with some channels replaced. */
export declare function withChannels(color: Oklch, patch: Partial<Oklch>): Oklch;
//#endregion