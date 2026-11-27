import { NavKey, RovingOrientation, TextDirection } from "./roving/nav.js";
//#region src/core/toolbar.d.ts
/**
 * Whether an item is disabled: the toolbar, its group or the item itself says so. A disabled toolbar disables every
 * button and input in it, a disabled group the ones inside it.
 */
export declare function toolbarItemDisabled(facts: {
  readonly toolbar: boolean;
  readonly group?: boolean;
  readonly own: boolean;
}): boolean;
/**
 * Whether the arrow keys step over an item. A disabled item stays a stop of the toolbar (it can be focused and its name read)
 * unless it opted out with `focusableWhenDisabled={false}`; a link can never be disabled.
 */
export declare function toolbarItemSkipped(facts: {
  readonly disabled: boolean;
  readonly focusableWhenDisabled: boolean;
}): boolean;
/** The caret of a text field: where its selection starts and ends (null: the field has no selection, such as `type=number`) and how long its text is. */
export interface TextFieldCaret {
  readonly selectionStart: number | null;
  readonly selectionEnd: number | null;
  readonly valueLength: number;
}
/**
 * Whether a text field keeps `event` for itself. A field moves its own caret with the arrow keys, so the toolbar takes a key only
 * when the caret has nowhere left to go in that direction: Shift (extending a selection) and a selection that is not collapsed belong
 * to the field, the key that moves forward stays with the field until the caret is at the end of the text, the key that moves back until it is at the
 * start, and Home and End are always the field's (they move the caret to the ends of the line). A field with no selection
 * (`selectionStart` null) is not a text field for this rule: the toolbar takes the key.
 */
export declare function textFieldKeepsKey(event: NavKey, caret: TextFieldCaret, options: {
  readonly orientation: RovingOrientation;
  readonly dir?: TextDirection;
}): boolean;
/** The orientation of a toolbar's separator: perpendicular to the toolbar, so a horizontal toolbar has vertical dividers. */
export declare function toolbarSeparatorOrientation(orientation: Exclude<RovingOrientation, "both">): Exclude<RovingOrientation, "both">;
//#endregion