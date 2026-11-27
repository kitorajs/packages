import * as React from "react";
//#region src/native-select.d.ts
interface NativeSelectOption {
  readonly value: string;
  readonly label: string;
  /** BCP 47 tag of the label's language (a language picker names each language in itself). */
  readonly lang?: string;
  readonly disabled?: boolean;
}
/** A group of options, rendered as an `<optgroup>` labelled `label`. */
export interface NativeSelectOptionGroup {
  readonly label: string;
  readonly options: readonly NativeSelectOption[];
  /** Disables every option in the group. */
  readonly disabled?: boolean;
}
/** The height of a `NativeSelect`: `sm` is the compact 28px control, `default` matches `SelectTrigger`. */
export type NativeSelectSize = "sm" | "default";
export interface NativeSelectProps extends Omit<React.ComponentProps<"select">, "value" | "defaultValue" | "children" | "size"> {
  /** The chosen value (controlled). Leave it out and use `defaultValue` for an uncontrolled select. */
  readonly value?: string;
  /** The value chosen at first (uncontrolled). */
  readonly defaultValue?: string;
  /** The chosen value as a string, after every change (alongside the native `onChange` event). */
  readonly onValueChange?: (value: string) => void;
  /** The options, flat or in `{ label, options }` groups. Ignored when `children` are given. */
  readonly options?: readonly (NativeSelectOption | NativeSelectOptionGroup)[];
  /** `NativeSelectOption` / `NativeSelectOptGroup` parts (or plain `<option>` / `<optgroup>`), instead of `options`. */
  readonly children?: React.ReactNode;
  /** Text of a disabled empty first option, shown while nothing is chosen. */
  readonly placeholder?: string;
  /** `sm` is today's compact 28px / 13px control; `default` matches `SelectTrigger`'s default height. @default "sm" */
  readonly size?: NativeSelectSize;
  /** Classes for the `<select>` itself (`className` is the wrapper's). */
  readonly selectClassName?: string;
  /** Classes for each `<option>` from `options` (how far a platform honours them varies). */
  readonly optionClassName?: string;
}
/** One `<option>`, drawn on the page colours (where a platform lets an option be styled). */
declare function NativeSelectOption({ className, ...props }: React.ComponentProps<"option">): import("react/jsx-runtime").JSX.Element;
/** An `<optgroup>`: `label` names the group; `disabled` disables every option in it. */
declare function NativeSelectOptGroup({ className, ...props }: React.ComponentProps<"optgroup">): import("react/jsx-runtime").JSX.Element;
/**
 * A native select. Invariant: a controlled `value` is one of the option values (or `""` with a `placeholder`);
 * the chevron is decorative (the platform control stays the whole hit area).
 */
declare function NativeSelect({ value, defaultValue, onChange, onValueChange, options, children, placeholder, size, className, selectClassName, optionClassName, ...props }: NativeSelectProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { NativeSelect, NativeSelectOptGroup, NativeSelectOption };