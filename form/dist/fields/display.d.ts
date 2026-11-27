import { DisplayFieldProps } from "../react/components.js";
import "../react/index.js";
//#region src/fields/display.d.ts
/** Visual tones of {@link DisplayField}; the canonical list for docs and pickers. */
export declare const DISPLAY_TONES: readonly ["total", "inline"];
/** A visual tone from `DISPLAY_TONES`: `"total"` (a shaded summary row) or `"inline"`. */
export type DisplayTone = (typeof DISPLAY_TONES)[number];
/** Class per tone; targets the headless markup (`span` = label, `output` = value). */
export declare const DISPLAY_TONE_CLASS: Readonly<Record<DisplayTone, string>>;
export interface StyledDisplayFieldProps extends DisplayFieldProps {
  /**
   * Look of the row: `"total"` is a shaded summary row, `"inline"` a plain label and value.
   * @default "total"
   */
  tone?: DisplayTone;
}
/** `Field.Display` with the catalog look; `className` merges after the tone's class. */
export declare function DisplayField({ tone, className, ...rest }: StyledDisplayFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion