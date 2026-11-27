import { Direction } from "../core/vocabulary.js";
import { FocusEvent, KeyboardEvent } from "react";
//#region src/react/roving.d.ts
/** Marks a focus target of a roving list; its value is the item id. */
export declare const ROVING_ATTR = "data-dnd-roving";
/** Which arrows move focus: one axis, or all four (a grid walks in reading order). */
export declare const ROVING_ORIENTATIONS: readonly ["vertical", "horizontal", "both"];
/** Which arrows move focus: one of `ROVING_ORIENTATIONS`. */
export type RovingOrientation = (typeof ROVING_ORIENTATIONS)[number];
/** `useRovingFocus` options. */
export interface RovingFocusOptions {
  /** Default `vertical`. */
  readonly orientation?: RovingOrientation;
  /** `rtl` mirrors Left and Right. */
  readonly dir?: Direction;
}
/** What `useRovingFocus` returns: spread the handlers on the list, `itemProps(id)` on each item's focus target. */
export interface RovingFocus {
  /** The id currently in the tab order. */
  readonly active: string | undefined;
  readonly itemProps: (id: string) => {
    readonly tabIndex: 0 | -1;
    readonly [ROVING_ATTR]: string;
  };
  readonly onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  readonly onFocus: (event: FocusEvent<HTMLElement>) => void;
}
/** One tab stop for the list `ids` (in display order); see the file header. */
export declare function useRovingFocus(ids: readonly string[], options?: RovingFocusOptions): RovingFocus;
//#endregion