import { RovingOrientation } from "../core/roving/nav.js";
import * as React from "react";
//#region src/react/rovingGroup.d.ts
/** What an item tells its group. */
export interface RovingGroupItem {
  readonly id: string;
  readonly element: HTMLElement;
  readonly disabled: boolean;
  /** Whether this item is the group's chosen one (the checked radio); the tab stop prefers it. */
  readonly checked: boolean;
  readonly value: unknown;
}
/** How a roving group moves: its orientation and what the arrow keys do at the ends. */
export interface UseRovingGroupParameters {
  readonly orientation: RovingOrientation;
  /** Wrap from the last item to the first. */
  readonly loop: boolean;
  /** Home and End jump to the ends (a toolbar: yes, a radio group: no). */
  readonly homeEnd: boolean;
  /** Treat Shift+arrow as the arrow (a radio group does), instead of ignoring it. */
  readonly ignoreShift?: boolean;
  /** Move on a key another handler already prevented. A focusable disabled item (a tab) swallows keys with `preventDefault` and must still be left. */
  readonly handlePrevented?: boolean;
  /** Forget the remembered item when focus leaves the group (a radio group does). */
  readonly forgetFocusOnLeave?: boolean;
  /** An item that keeps this key for itself (a text field moving its caret): the group leaves the key alone. Asked for keys that would move focus. */
  readonly keepsKey?: (event: React.KeyboardEvent<HTMLElement>) => boolean;
  /** Called after focus moved to `item` (at `index` among `items`, in DOM order) by a key. */
  readonly onMove?: (item: RovingGroupItem, event: React.KeyboardEvent<HTMLElement>, position: {
    readonly index: number;
    readonly items: readonly RovingGroupItem[];
  }) => void;
}
/** What a group hands its items (put it in a context): stable until the tab stop moves. */
export interface RovingGroup {
  /** Add an item; returns the function that removes it. Safe to call from a layout effect. */
  readonly register: (item: Omit<RovingGroupItem, "element"> & {
    readonly element: HTMLElement | null;
  }) => () => void;
  /** The id of the item with `tabindex="0"`, or `null` when no item is enabled; `undefined` before items registered. */
  readonly tabStopId: string | null | undefined;
  /** Record which item took focus. */
  readonly setFocusedId: (id: string) => void;
}
/** What `useRovingGroup` returns. */
export interface UseRovingGroupResult {
  /** Props for the group's root element (key and blur handling). */
  readonly rootProps: {
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
    onBlur: (event: React.FocusEvent<HTMLElement>) => void;
  };
  /** For the items, through a context. */
  readonly group: RovingGroup;
  /** The item before or after `element` in the group's order (wrapping when the group loops, skipping items that opted out), or null when there is none other than `element`. */
  readonly neighbour: (element: HTMLElement, step: -1 | 1) => HTMLElement | null;
}
/** The group side: registry, tab stop, arrow keys. */
export declare function useRovingGroup(params: UseRovingGroupParameters): UseRovingGroupResult;
/** What an item gets back: spread `tabIndex` and `onFocus` on the element, attach `ref`. */
export interface RovingItemProps {
  /** Registers the element with the group. */
  readonly ref: React.RefCallback<HTMLElement>;
  /** 0 on the group's one tab stop, -1 on the others. */
  readonly tabIndex: number | undefined;
  /** Makes this item the tab stop when it gets focus by other means. */
  readonly onFocus: () => void;
}
/**
 * The item side. With no group (`group` undefined) the item is a plain control: no `tabIndex` of its own.
 * `value` is handed back to the group's `onMove` so a radio group knows what to select.
 */
export declare function useRovingItem(group: RovingGroup | undefined, params: {
  readonly disabled: boolean;
  readonly checked?: boolean;
  readonly value?: unknown;
}): RovingItemProps;
//#endregion