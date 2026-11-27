import { NumberFieldKeyAction } from "../core/number.js";
import "../core/index.js";
import { ChangeEvent, KeyboardEvent } from "react";
import { LARGE_STEP_FACTOR, NumberFieldModel, NumberFieldOptions, numberFieldModelOptions } from "@kitora/primitives/react";
//#region src/react/use-number-field.d.ts
/** The options of a number input: the primitives' `NumberFieldOptions`, shared with ui's `NumberFieldControl` preset. */
type NumberFieldOptions$1 = NumberFieldOptions;
/** What `useNumberField` returns: the value, the typed text, and the handlers for a host's own input. */
export interface NumberFieldState {
  /** The committed value. */
  readonly value: number | null;
  /** The text in the input (what is being typed, or the formatted value). */
  readonly inputValue: string;
  /** The committed value formatted (empty for null): the spinbutton's `aria-valuetext`. */
  readonly formatted: string;
  /** The lowest allowed value, if any. */
  readonly min: number | undefined;
  /** The highest allowed value, if any. */
  readonly max: number | undefined;
  /** How far one step moves the value. */
  readonly step: number;
  /** Whether the field is disabled. */
  readonly disabled: boolean;
  /** Whether the value is shown but cannot be changed. */
  readonly readOnly: boolean;
  /** Whether a step up is possible (enabled, editable, below `max`). */
  readonly canIncrement: boolean;
  /** Whether a step down is possible (enabled, editable, above `min`). */
  readonly canDecrement: boolean;
  /** Replaces the typed text when the formatter accepts it; returns whether it did. */
  readonly setInputValue: (text: string) => boolean;
  /** Parses the typed text, sets the value and re-formats the input; returns the committed value. */
  readonly commit: () => number | null;
  /** Runs one key-table action (after committing the typed text). */
  readonly perform: (action: NumberFieldKeyAction) => void;
  /** Steps the value up by `step` (after committing the typed text). */
  readonly increment: () => void;
  /** Steps the value down by `step` (after committing the typed text). */
  readonly decrement: () => void;
  /** Props for the `<input>`: change, key and blur handlers. */
  readonly onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** The input's keyboard map: ↑/↓ step, Shift or PageUp/PageDown the large step, Alt the small one, Home/End to the bounds, Enter commits. */
  readonly onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  /** Commits the typed text when the input loses focus. */
  readonly onBlur: () => void;
  /** Attach to the input for `stepOnWheel` (a non-passive listener, so the page does not scroll while stepping). */
  readonly inputRef: (element: HTMLInputElement | null) => void;
}
/** The prop-getter shape of a number field's model. */
export declare function numberFieldState(model: NumberFieldModel): NumberFieldState;
/** The number field's state and handlers (see file header). */
export declare function useNumberField(options?: NumberFieldOptions$1): NumberFieldState;
/** The state of the enclosing `NumberField.Root` in this kit's shape, and the input's id (for a part that is not one of the primitives' own). */
export declare function useNumberFieldContextState(): NumberFieldState & {
  readonly inputId: string | undefined;
};
//#endregion
export { LARGE_STEP_FACTOR, NumberFieldOptions$1 as NumberFieldOptions, numberFieldModelOptions };