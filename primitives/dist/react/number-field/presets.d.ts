import { NumberFormatOptions, NumberFormatter } from "../../core/number.js";
import { NumberFieldModelParameters } from "./use-number-field.js";
//#region src/react/number-field/presets.d.ts
/** Large step = step × this, unless `largeStep` is given (PageUp, Shift+↑). */
export declare const LARGE_STEP_FACTOR = 10;
/** The options of Kitora's usual number input, which {@link numberFieldModelOptions} maps onto `useNumberFieldModel`'s parameters. */
export interface NumberFieldOptions {
  /** The controlled value; `null` is a real "empty" value, `undefined` hands the state to the hook. */
  readonly value?: number | null;
  /** Initial value when uncontrolled. Default null (empty). */
  readonly defaultValue?: number | null;
  /** Every committed change (typing commits on blur or Enter; steps commit at once). */
  readonly onValueChange?: (value: number | null) => void;
  /** BCP 47 locale for separators and formatting; default the host's. */
  readonly locale?: string;
  /** Intl options: `{ style: "currency", currency: "EUR" }`, `{ style: "percent" }`, `{ style: "unit", unit: "kilogram" }`… */
  readonly format?: NumberFormatOptions;
  /** Text ↔ number adapter; default `intlNumberFormatter`. */
  readonly formatter?: NumberFormatter;
  readonly min?: number;
  readonly max?: number;
  /** Default 1, or 0.01 for `style: "percent"` (one percent). */
  readonly step?: number;
  /** PageUp/PageDown and Shift+↑/↓; default step × {@link LARGE_STEP_FACTOR}. */
  readonly largeStep?: number;
  readonly disabled?: boolean;
  readonly readOnly?: boolean;
  /** Step with the mouse wheel while the input is focused. Default false. */
  readonly stepOnWheel?: boolean;
  /**
   * Commit while typing, like a native `<input type="number">`: every accepted
   * keystroke whose text parses (or is empty) becomes the value at once, unclamped
   * and without re-formatting the text; blur and Enter still round, clamp and
   * re-format. For hosts that react to each keystroke (a form's live totals and
   * validation). Default false (commit on blur or Enter only).
   */
  readonly commitOnInput?: boolean;
}
/** The model parameters for {@link NumberFieldOptions}: commit on blur by default, one percent for a percent, the large step ten steps, the small step a tenth. */
export declare function numberFieldModelOptions({ value, defaultValue, onValueChange, locale, format, formatter, min, max, step: stepProp, largeStep, disabled, readOnly, stepOnWheel, commitOnInput }: NumberFieldOptions): NumberFieldModelParameters;
//#endregion