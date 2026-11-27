import { NavKey, RovingOrientation, TextDirection } from "./nav.js";
//#region src/core/roving/tab-stop.d.ts
/** What a group needs to know to move focus. */
export interface GroupMoveOptions {
  /** Which arrows move: `horizontal` (left and right), `vertical` (up and down) or `both` (a radio group). */
  readonly orientation: RovingOrientation;
  /** Reading direction; `rtl` mirrors left and right so "next" always follows reading order. */
  readonly dir?: TextDirection;
  /** Wrap from the last item to the first and back. Default true (APG radio group and toolbar). */
  readonly loop?: boolean;
  /** Whether Home and End move to the first and last item. Default true; a radio group leaves them alone. */
  readonly homeEnd?: boolean;
  /** How many items the group has, disabled ones included. */
  readonly count: number;
  /** Disabled items are skipped. */
  readonly isDisabled?: (index: number) => boolean;
}
/** True when `event` is a key this group navigates with, whether or not there is anywhere to go. */
export declare function isGroupMoveKey(event: NavKey, options: Pick<GroupMoveOptions, "orientation" | "dir" | "homeEnd">): boolean;
/**
 * The index focus moves to when `event` is pressed on item `current`, or `null` when the key is not a
 * navigation key for this group, the group has no other enabled item, or the edge is reached without `loop`.
 * `current` may be -1 (focus is in the group but on no item): the next key then lands on the first enabled
 * item and the previous key on the last.
 */
export declare function groupMoveTarget(event: NavKey, current: number, options: GroupMoveOptions): number | null;
/**
 * The one item that is a tab stop (`tabindex="0"`, the rest `-1`): the first of `preferred` that is a valid
 * enabled index (the item that holds focus, the checked radio, the item last focused), else the first enabled
 * item, else `null` (every item disabled: nothing to tab to).
 */
export declare function groupTabStop(count: number, isDisabled: (index: number) => boolean, preferred?: ReadonlyArray<number | null | undefined>): number | null;
//#endregion