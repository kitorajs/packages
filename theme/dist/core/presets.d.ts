import { Oklch } from "./color.js";
//#region src/core/presets.d.ts
/** A named brand colour the designer offers as a one-click starting point. */
export interface BrandPreset {
  readonly id: string;
  readonly label: string;
  readonly color: Oklch;
}
/** The built-in brand presets, at their light-mode lightness (the gallery Theme Lab's set). */
export declare const BRAND_PRESETS: readonly BrandPreset[];
//#endregion