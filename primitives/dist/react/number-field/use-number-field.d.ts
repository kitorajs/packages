import { NumberFormatOptions, NumberFormatter } from "../../core/number.js";
import { NumberFieldChangeEventDetails, NumberFieldCommitEventDetails, NumberFieldDirectionalReason, NumberFieldRootState } from "./types.js";
import * as React from "react";
//#region src/react/number-field/use-number-field.d.ts
/** What the model takes (Base UI's `NumberField.Root` props, plus the extras in the file comment). */
export interface NumberFieldModelParameters {
  id?: string | undefined;
  min?: number | undefined;
  max?: number | undefined;
  /** @default 0.1 (Alt held) */
  smallStep?: number | undefined;
  /** @default 1 */
  step?: number | "any" | undefined;
  /** @default 10 (Shift, PageUp and PageDown) */
  largeStep?: number | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  readOnly?: boolean | undefined;
  name?: string | undefined;
  /** The controlled value; `null` is a real "empty". */
  value?: number | null | undefined;
  /** The uncontrolled starting value. */
  defaultValue?: number | null | undefined;
  onValueChange?: ((value: number | null, details: NumberFieldChangeEventDetails) => void) | undefined;
  onValueCommitted?: ((value: number | null, details: NumberFieldCommitEventDetails) => void) | undefined;
  /** Step with the wheel while the input is focused. @default false */
  allowWheelScrub?: boolean | undefined;
  /** Snap to the step's multiples when stepping. @default false */
  snapOnStep?: boolean | undefined;
  /** Direct text entry may be outside min and max without clamping. @default false */
  allowOutOfRange?: boolean | undefined;
  format?: NumberFormatOptions | undefined;
  locale?: Intl.LocalesArgument | undefined;
  formatter?: NumberFormatter | undefined;
  commitOnInput?: boolean | undefined;
  clampOnBlur?: boolean | undefined;
  snapGrid?: "amount" | "step" | undefined;
  emptyStart?: "zero" | "bound" | undefined;
}
/** Everything the parts (and a kit's own markup) read. */
export interface NumberFieldModel {
  readonly id: string | null | undefined;
  readonly inputRef: React.RefObject<HTMLInputElement | null>;
  readonly inputValue: string;
  readonly value: number | null;
  readonly valueRef: React.RefObject<number | null>;
  readonly min: number | undefined;
  readonly max: number | undefined;
  readonly step: number;
  readonly smallStep: number;
  readonly largeStep: number;
  readonly disabled: boolean;
  readonly readOnly: boolean;
  readonly required: boolean;
  readonly name: string | undefined;
  readonly state: NumberFieldRootState;
  readonly formatted: string;
  readonly canIncrement: boolean;
  readonly canDecrement: boolean;
  readonly isScrubbing: boolean;
  readonly setIsScrubbing: (scrubbing: boolean) => void;
  readonly allowInputSyncRef: React.RefObject<boolean>;
  readonly lastChangedValueRef: React.RefObject<number | null>;
  readonly hasPendingCommitRef: React.RefObject<boolean>;
  readonly onValueCommitted: (value: number | null, details: NumberFieldCommitEventDetails) => void;
  readonly getStepAmount: (event?: {
    altKey?: boolean;
    shiftKey?: boolean;
  } | null) => number;
  readonly setValue: (value: number | null, details: NumberFieldChangeEventDetails) => boolean;
  readonly incrementValue: (amount: number, options: {
    direction: 1 | -1;
    event?: Event | React.SyntheticEvent | undefined;
    reason: NumberFieldDirectionalReason;
    currentValue?: number | null | undefined;
  }) => boolean;
  /** The text in the input as a number (null when empty or unreadable), through the formatter. */
  readonly parse: (text: string) => number | null;
  /** Show `text` in the input when the formatter accepts it; returns whether it did. */
  readonly setInputText: (text: string) => boolean;
  /** Parse the typed text, hold it in range, set it and re-format the input (blur and Enter); returns the committed value or `undefined` when nothing was typed to commit. */
  readonly commit: (reason: "input-blur" | "keyboard", event?: Event) => number | null | undefined;
  readonly handleChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  readonly handleKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  readonly handlePaste: (event: React.ClipboardEvent<HTMLInputElement>) => void;
}
/** See the file comment. */
export declare function useNumberFieldModel(params: NumberFieldModelParameters): NumberFieldModel;
//#endregion