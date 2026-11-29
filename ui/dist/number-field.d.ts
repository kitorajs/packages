import { NumberField as NumberField$1, NumberFieldOptions } from "@kitora/primitives/react";
import * as React from "react";
//#region src/number-field.d.ts
/**
 * A number input with steppers: locale-aware typing and formatting (`locale`, `format` as `Intl.NumberFormat` options), `min`, `max`,
 * `step` (Shift takes `largeStep`, Alt `smallStep`), the arrow keys, press and hold on the buttons, `allowWheelScrub`, and a
 * `NumberFieldScrubArea` to drag a value. Works with `Field`: the label names the input, the description and the error are announced with it,
 * and `name` submits the raw number. Compose `NumberFieldGroup`, `NumberFieldInput`, `NumberFieldDecrement` and `NumberFieldIncrement` inside it.
 */
declare function NumberField({ className, ...props }: NumberField$1.Root.Props): import("react/jsx-runtime").JSX.Element;
/** The bordered shell around the input and its buttons; it shows the focus ring when the input has focus. */
declare function NumberFieldGroup({ className, ...props }: NumberField$1.Group.Props): import("react/jsx-runtime").JSX.Element;
/** The text input of the number field: a spinbutton. */
declare function NumberFieldInput({ className, ...props }: NumberField$1.Input.Props): import("react/jsx-runtime").JSX.Element;
/** The + stepper: a ghost icon button with a plus glyph (pass children to replace it). Press and hold repeats. */
declare function NumberFieldIncrement({ className, children, ...props }: NumberField$1.Increment.Props): import("react/jsx-runtime").JSX.Element;
/** The − stepper: a ghost icon button with a minus glyph (pass children to replace it). Press and hold repeats. */
declare function NumberFieldDecrement({ className, children, ...props }: NumberField$1.Decrement.Props): import("react/jsx-runtime").JSX.Element;
/** A label (or any element) that changes the value when pressed and dragged: the pointer is locked while it is, and `NumberFieldScrubAreaCursor` follows it. */
declare function NumberFieldScrubArea({ className, direction, ...props }: NumberField$1.ScrubArea.Props): import("react/jsx-runtime").JSX.Element;
/** The cursor that replaces the pointer while a scrub area is dragged. */
declare function NumberFieldScrubAreaCursor({ className, children, ...props }: NumberField$1.ScrubAreaCursor.Props): import("react/jsx-runtime").JSX.Element;
/** The input props a host may add to a preset's input (the field owns the value, the type, the role and the bounds). */
export type NumberFieldControlInputProps = Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "type" | "min" | "max" | "step" | "role">;
/**
 * The `NumberFieldControl` props an app sets once (`UIDefaultsProvider numberField`): the steppers' names and icons,
 * whether they show, and the formatting locale. `labels` and `icons` merge with the use's own.
 */
export type NumberFieldDefaults = Partial<Pick<NumberFieldControlProps, "labels" | "icons" | "steppers" | "locale">>;
/**
 * A `NumberFieldInput` `render` that runs the field's own `onChange`, `onKeyDown` and `onBlur` first and then the host's, so a host
 * handler sees the committed value (the primitives' parts run a caller's handlers first). `NumberFieldControl`'s `inputProps` and the
 * pickers kit's `NumberInput.Input` use it.
 */
declare function renderWithFieldHandlersFirst({ onChange, onKeyDown, onBlur }: Pick<NumberFieldControlInputProps, "onChange" | "onKeyDown" | "onBlur">): (props: React.ComponentProps<"input">) => import("react/jsx-runtime").JSX.Element;
/** The preset's strings (`labels`), English by default. */
export interface NumberFieldLabels {
  /** The + stepper's name. */
  increase: string;
  /** The − stepper's name. */
  decrease: string;
}
/** The English stepper names `NumberFieldControl` uses for any label `labels` leaves out. */
export declare const DEFAULT_NUMBER_FIELD_LABELS: NumberFieldLabels;
/** Every part of the preset, for `classNames`. */
export type NumberFieldControlPart = "root" | "group" | "input" | "increment" | "decrement";
export interface NumberFieldControlProps extends NumberFieldOptions {
  /** The input's id (default generated). */
  id?: string;
  /** Submits the raw number (not the formatted text) under this name with a surrounding `<form>`. */
  name?: string;
  /** The `form` the number posts into. */
  form?: string;
  /** A surrounding `<form>` refuses to submit while the field is empty. */
  required?: boolean;
  /** Text shown in the input while it is empty. */
  placeholder?: string;
  /** Whether to show the − / + steppers. @default true */
  steppers?: boolean;
  /** The steppers' names; each one left out falls back to `DEFAULT_NUMBER_FIELD_LABELS`. */
  labels?: Partial<NumberFieldLabels>;
  /** The steppers' content; default a plus and a minus glyph. */
  icons?: {
    readonly increment?: React.ReactNode;
    readonly decrement?: React.ReactNode;
  };
  /** Classes for the root, merged after `classNames.root`. */
  className?: string;
  /** Classes for each part, by part name. @default {} */
  classNames?: Partial<Readonly<Record<NumberFieldControlPart, string>>>;
  /** Props for the input (extra handlers, `autoFocus`…); its `onChange`, `onKeyDown` and `onBlur` run after the field's own. @default {} */
  inputProps?: NumberFieldControlInputProps;
  /** The input's accessible name, when no `Field` label or `aria-labelledby` names it. */
  "aria-label"?: string;
  /** The id of the element that names the input. */
  "aria-labelledby"?: string;
  /** The ids of the elements that describe the input (help text, an error). */
  "aria-describedby"?: string;
}
/**
 * The number-input preset: the bordered group with the input and − / + steppers (out of the tab order: the input's arrow keys do the
 * same; press and hold repeats), set up the way Kitora's number inputs always have been (`numberFieldModelOptions`: commit on blur
 * or Enter, one percent per step for a percent format, Shift / PageUp for ten steps and Alt for a tenth, `stepOnWheel` only while the
 * input has focus, `locale`, `format`, `formatter`, `min`, `max`, `step`, `largeStep`). `name` posts the raw number. The pickers kit's
 * `NumberInput` renders this with its own look and its catalog's stepper names.
 */
declare function NumberFieldControl(inProps: NumberFieldControlProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { NumberField, NumberFieldControl, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput, NumberFieldScrubArea, NumberFieldScrubAreaCursor, renderWithFieldHandlersFirst };