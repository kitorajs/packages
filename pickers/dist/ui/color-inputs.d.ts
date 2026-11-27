import { ColorFormat, Hsva } from "../core/color.js";
import "../core/index.js";
//#region src/ui/color-inputs.d.ts
export interface ColorInputsProps {
  /** The current colour the inputs show. */
  readonly value: Hsva;
  /** Called when a typed entry commits (blur or Enter), with the new colour. */
  readonly onChange: (value: Hsva) => void;
  /**
   * Whether to show the opacity (%) input.
   * @default true
   */
  readonly alpha?: boolean;
  /**
   * Formats offered by the switch. A single format hides the switch.
   * @default ["hex", "rgb", "hsl"]
   */
  readonly formats?: readonly ColorFormat[];
  /** Controlled format; uncontrolled starts at `defaultFormat` (default the first of `formats`). */
  readonly format?: ColorFormat;
  /** The format shown first when uncontrolled; the first of `formats` when unset. */
  readonly defaultFormat?: ColorFormat;
  /** Called when the user switches format, with the new format. */
  readonly onFormatChange?: (format: ColorFormat) => void;
  /** Whether the switch and the inputs are disabled. */
  readonly disabled?: boolean;
  /** Extra classes for the root element. */
  readonly className?: string;
}
/** Format switch plus per-channel inputs for typing an exact colour; commits on blur/Enter, invalid entries revert. */
export declare function ColorInputs({ value, onChange, alpha, formats, format, defaultFormat, onFormatChange, disabled, className }: ColorInputsProps): import("react/jsx-runtime").JSX.Element;
//#endregion