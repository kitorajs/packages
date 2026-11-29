import { OTPFieldOptions, OTPFieldPreview } from "@kitora/primitives/react";
import * as React from "react";
//#region src/otp-field.d.ts
/**
 * A one-time-code field: one box per character. Typing moves on, a paste or an autofill spreads the whole code, Backspace steps
 * back and the arrow keys move between boxes. `length` boxes need `length` `OTPFieldInput` inside; `validationType` picks digits, letters or both,
 * `mask` hides the characters and `onValueComplete` fires once the last box is filled. Works with `Field` (the label names the group and the
 * first box). Built from Base UI's OTPFieldPreview parts.
 */
declare function OTPFieldRoot({ className, ...props }: OTPFieldPreview.Root.Props): import("react/jsx-runtime").JSX.Element;
/** The opt-in box sizes. `md` is the `otp` slot's box (no `data-size`); `sm` and `lg` are 0.8× and 1.2× of it, so they follow a design language's box too. */
export type OTPFieldSize = "sm" | "md" | "lg";
export interface OTPFieldInputProps extends Omit<OTPFieldPreview.Input.Props, "size"> {
  /** Opt-in box size, written as `data-size` (unset or `md` keeps the slot's box). */
  size?: OTPFieldSize;
}
/** One box of the code. */
declare function OTPFieldInput({ className, size, ...props }: OTPFieldInputProps): import("react/jsx-runtime").JSX.Element;
/** A dash between two groups of boxes. */
declare function OTPFieldSeparator({ className, ...props }: OTPFieldPreview.Separator.Props): import("react/jsx-runtime").JSX.Element;
/** A run of boxes between separators. */
declare function OTPFieldGroup({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The preset's strings (`labels`), English by default. */
export interface OTPFieldLabels {
  /** The group's name, and the start of each box's name ("One-time code, character 2 of 6"). */
  group: string;
}
/** The English strings `OTPField` uses for any label `labels` leaves out. */
export declare const DEFAULT_OTP_FIELD_LABELS: OTPFieldLabels;
export interface OTPFieldProps extends OTPFieldOptions {
  /** Insert a separator after this many boxes (3 for "123–456"). Default: half of `length` when it is even and above 4, none otherwise; `null` for none. */
  groupSize?: number | null;
  /** The box size for every box (unset or `md` keeps the `otp` slot's box). */
  size?: OTPFieldSize;
  /** The strings; `label` (kept from the pickers kit) sets `labels.group` too. */
  labels?: Partial<OTPFieldLabels>;
  /** Posts the code with a surrounding `<form>`. */
  name?: string;
  /** The `form` the code posts into. */
  form?: string;
  /** A surrounding `<form>` refuses to submit until every box is filled. */
  required?: boolean;
  /** The id of the first box. */
  id?: string;
  /** Classes for the root, merged after `classNames.root`. */
  className?: string;
  /** Classes for the root, each group, each box and each separator. @default {} */
  classNames?: {
    readonly root?: string;
    readonly group?: string;
    readonly slot?: string;
    readonly separator?: string;
  };
}
/** The `OTPField` props an app sets once (`UIDefaultsProvider otpField`): the box size, the grouping and the words (`labels` merges with the use's own). */
export type OTPFieldDefaults = Partial<Pick<OTPFieldProps, "size" | "groupSize" | "labels">>;
/**
 * The one-time-code preset: `length` boxes in groups with a separator between them (`groupSize`), sized by `size` from the `otp`
 * slot, `charset` `numeric` or upper-cased `alphanumeric`, `onComplete` once the last box is filled, `invalid`, `autoFocus` (the
 * first empty box), `autoComplete="one-time-code"` on the first box (an autofilled code spreads), `name` posting the code, each
 * box named "One-time code, character N of M" (`labels`). Keyboard and ARIA are the primitives' (typing advances, paste and
 * autofill spread, Backspace steps back, arrows, Home / End, right to left flips the arrows). The pickers kit's `OtpField`, the
 * auth kit's re-export and the form kit's `OTPField` render this.
 */
declare function OTPField(inProps: OTPFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { OTPField, OTPFieldGroup, OTPFieldInput, OTPFieldRoot, OTPFieldSeparator };