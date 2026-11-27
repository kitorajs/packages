//#region src/core/radio.d.ts
/** A radio's checked state: its `value` equals the group's. A radio outside a group is never checked. */
export declare function isRadioChecked<V>(groupValue: V | null | undefined, value: V): boolean;
/** What a radio submits: its value as a string (JSON for a non-string value, `""` for `null`). A radio without a value submits the native default, `"on"`. */
export declare function radioFormValue(value: unknown): string | undefined;
/**
 * The group value after the radio at `index` was chosen (by click, Space or an arrow key), or `null` when
 * nothing changes: the index is out of range, the radio is disabled, the group is read-only, or it is
 * already the checked one (a radio group cannot be unchecked by pressing the checked radio again).
 */
export declare function chooseRadio<V>(values: readonly V[], groupValue: V | null | undefined, index: number, options?: {
  readonly disabled?: boolean;
  readonly readOnly?: boolean;
}): V | null;
//#endregion