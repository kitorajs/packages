import * as React from "react";
import { RovingOrientation } from "@kitora/keyboard/roving";
//#region src/keyboard/use-list-navigation.d.ts
interface Options {
  count: number;
  onSelect: (index: number) => void;
  /** Reset the highlighted index when this changes. Typically the
   *  filtered-list reference or query string. */
  resetKey?: unknown;
  /** The index highlighted on mount (default 0), e.g. the current value's
   *  row so the list opens on it. A `resetKey` change still goes to 0. */
  initialIndex?: number;
  wrap?: boolean;
  orientation?: RovingOrientation;
}
/**
 * Drop-in arrow-key navigation for any list-like dropdown, on the keyboard
 * kit's roving maths (`listMove` + `listIndex`): the same
 * key table and wrap rule as every other list in the repo. Focus stays in the
 * caller's input; the highlight is React state the caller renders. Returns:
 *   - `activeIndex`     — currently highlighted item
 *   - `setActiveIndex`  — set on hover so mouse + keyboard stay in sync
 *   - `onKeyDown`       — spread on input/container to capture arrows
 *   - `getItemRef(i)`   — attach to each item for scroll-into-view
 * Keys with Ctrl, ⌘, Alt or Shift are left alone (Shift+Home selects text).
 */
export declare function useListNavigation({ count, onSelect, resetKey, initialIndex, wrap, orientation }: Options): {
  activeIndex: number;
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
  onKeyDown: (e: React.KeyboardEvent) => void;
  getItemRef: (i: number) => (el: HTMLElement | null) => void;
};
//#endregion
export {};