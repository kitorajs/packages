import { BaseFieldProps } from "./fields.js";
import { ColorSwatch } from "./color-swatches.js";
//#region src/fields/color.d.ts
export interface ColorFieldProps extends Omit<BaseFieldProps, "pattern" | "prefix" | "suffix" | "counter" | "inputMode" | "minLength" | "maxLength"> {
  /** Preset colours: hex strings or `{ value, label }` (a label names the swatch for screen readers). Default: {@link DEFAULT_SWATCHES}; `[]` hides the row. */
  swatches?: readonly (string | ColorSwatch)[];
  /** Background the colour will be used on: the preview shows the contrast ratio and the field warns below `minContrast`. */
  contrastAgainst?: string;
  /**
   * Minimum contrast ratio for the warning (WCAG AA body text).
   * @default 4.5
   */
  minContrast?: number;
}
/** Swatches, a hex/rgb text box, the native picker and an optional contrast warning; stores canonical lowercase `#rrggbb`. */
export declare function ColorField({ name, swatches, contrastAgainst, minContrast, ...rest }: ColorFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion