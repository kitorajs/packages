import { Translator } from "../core/messages.js";
import "../core/index.js";
//#region src/fields/color-swatches.d.ts
/** One preset colour; `label` names it for screen readers ("Ocean"), else the hex is read. */
export interface ColorSwatch {
  value: string;
  label?: string;
}
/** The default presets named in `messages`' locale (ColorField uses its form's translator). */
export declare function defaultSwatches(messages?: Translator): ColorSwatch[];
/** The default presets with English names (see {@link defaultSwatches} for another locale). */
export declare const DEFAULT_SWATCHES: readonly ColorSwatch[];
/** Swatches normalized to canonical hex; entries that do not parse are dropped (a typo in a preset list must not crash the field). */
export declare function swatchList(swatches: readonly (string | ColorSwatch)[]): ColorSwatch[];
//#endregion