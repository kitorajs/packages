//#region src/core/checked.d.ts
/** What a checkbox looks like to styles and assistive tech. */
export type CheckedState = "checked" | "unchecked" | "indeterminate";
/** The visible state: `indeterminate` wins over `checked`. */
export declare function checkedState(checked: boolean, indeterminate?: boolean): CheckedState;
/** The `aria-checked` value: `"mixed"` while indeterminate (APG tri-state), else `"true"` or `"false"`. */
export declare function ariaChecked(checked: boolean, indeterminate?: boolean): "true" | "false" | "mixed";
/**
 * What activating a control changes `checked` to. A mixed checkbox becomes checked (APG: activating a
 * mixed parent checks everything); otherwise the box flips. The caller decides what happens to
 * `indeterminate` afterwards: it is the caller's flag.
 */
export declare function nextChecked(checked: boolean, indeterminate?: boolean): boolean;
/**
 * The value a form carries for a control: `value` (default `"on"`, the HTML default) while checked, `null`
 * (nothing submitted) while not. A checkbox that is only indeterminate and not checked submits nothing,
 * like a native one.
 */
export declare function submittedValue(checked: boolean, value: string | undefined): string | null;
//#endregion