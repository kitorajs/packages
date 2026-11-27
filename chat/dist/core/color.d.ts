//#region src/core/color.d.ts
/** The light and dark inks an avatar's initials choose between. */
export declare const LIGHT_INK = "#ffffff";
/** The dark ink, used when it reads better than {@link LIGHT_INK} on the background. */
export declare const DARK_INK = "#0f172a";
/** `#rgb` / `#rrggbb` to 0–255 channels, or null for anything else (named colours, `oklch()`…). */
export declare function parseHex(color: string): readonly [number, number, number] | null;
/** WCAG 2 relative luminance of a hex colour (0 black … 1 white), or null when it is not hex. */
export declare function relativeLuminance(color: string): number | null;
/** WCAG 2 contrast ratio between two hex colours (1 … 21), or null when either is not hex. */
export declare function contrastRatio(a: string, b: string): number | null;
/** The ink ({@link LIGHT_INK} or {@link DARK_INK}) with more contrast on `background`; light for non-hex input. */
export declare function readableInkOn(background: string): string;
//#endregion