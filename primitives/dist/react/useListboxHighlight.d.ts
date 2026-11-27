import { NavMove } from "../core/roving/nav.js";
import { ListboxMoveOptions, createListboxTypeahead } from "../core/listbox.js";
import { ItemRegistry } from "./useItemRegistry.js";
import * as React from "react";
//#region src/react/useListboxHighlight.d.ts
/** What an item may say about its place in the list: an explicit index (a virtualized list registers the window it mounts, not every item). */
export interface ListItemMeta {
  readonly index?: number | undefined;
}
/** Why the highlight changed: the keyboard moved it, the pointer hovered it, or the code did (an open, a filter, `autoHighlight`). */
export type ListHighlightReason = "keyboard" | "pointer" | "none";
/** What `useListboxHighlight` takes: DOM or virtual focus, whether the list shows, and how to reach its scroller and items. */
export interface ListHighlightOptions {
  /** `dom`: the highlighted option takes DOM focus. `virtual`: focus stays where it is (a combobox's input). */
  readonly focus: "dom" | "virtual";
  /** Whether the list is showing. A list that is not forgets its highlight and its typeahead search. */
  readonly active: boolean;
  /**
   * What the highlight follows when the registry changes: `element` (default) keeps the element highlighted and updates its index; `index` keeps the index
   * and highlights whatever element is at it now (a filtered list: the first row stays highlighted while the rows under it change).
   */
  readonly stick?: "element" | "index" | undefined;
  /** The scrolling element, which `scroll` brings the item into view of. */
  readonly getScroller: () => HTMLElement | null;
  /** `dom` focus: where focus goes when nothing is highlighted (the popup). */
  readonly getFallbackFocus?: (() => HTMLElement | null) | undefined;
  /** How much of the scroller's top and bottom something else covers (scroll arrows), so a scrolled-to item stays clear of it. */
  readonly getInsets?: (() => {
    readonly top: number;
    readonly bottom: number;
  }) | undefined;
  /** The number of items when it is not the registry's (a virtualized list with `items`). */
  readonly getCount?: (() => number) | undefined;
  /** Called when the highlighted index changes (not when the same index is set again). */
  readonly onHighlight?: ((index: number | null, details: {
    readonly reason: ListHighlightReason;
    readonly element: HTMLElement | null;
  }) => void) | undefined;
}
/** How `highlightElement` and `highlightIndex` highlight: whether to focus and scroll the item, and why. */
export interface HighlightOptions {
  /** `dom` focus only: move focus to the item (default true). Pass false when the item already has it. */
  readonly focus?: boolean | undefined;
  /** Bring the item into view (default false). */
  readonly scroll?: boolean | undefined;
  readonly reason?: ListHighlightReason | undefined;
}
/** How `move` moves the highlight: the list's navigation options, a grid's columns, whether to scroll, and why. */
export interface MoveHighlightOptions extends Omit<ListboxMoveOptions, "count"> {
  /** The list is a grid with this many items per row: the move is a grid move (`left`, `right`, `up`, `down`). */
  readonly columns?: number | undefined;
  readonly scroll?: boolean | undefined;
  readonly reason?: ListHighlightReason | undefined;
}
/** What `useListboxHighlight` returns: the item registry, the highlighted index and element, and the functions that move it. */
export interface ListHighlight<Meta extends object> {
  readonly registry: ItemRegistry<HTMLElement, Meta>;
  /** The highlighted index (null: nothing). */
  readonly activeIndex: number | null;
  /** The highlighted index now, without waiting for a render (event handlers). */
  readonly activeIndexRef: React.RefObject<number | null>;
  /** The highlighted element: null when nothing is, or when its item is not mounted (virtualized). */
  readonly highlighted: HTMLElement | null;
  readonly highlightedRef: React.RefObject<HTMLElement | null>;
  /** Highlights `element` (null: nothing). */
  readonly highlightElement: (element: HTMLElement | null, options?: HighlightOptions) => void;
  /** Highlights the item at `index` (null: nothing); it need not be mounted. */
  readonly highlightIndex: (index: number | null, options?: HighlightOptions) => void;
  /** The element registered at `index`, if mounted. */
  readonly elementAt: (index: number) => HTMLElement | null;
  /** The index of `element` among the registered items, or -1. */
  readonly indexOf: (element: HTMLElement) => number;
  /** The same from the last render's registry (a Map: cheap enough for every item of a long list to ask while it renders; -1 until the item has registered). */
  readonly positionOf: (element: HTMLElement | null) => number;
  /** How many items the list has. */
  readonly count: () => number;
  /** Moves the highlight as `move` says from where it is; returns the index it landed on (-1: nothing highlighted now), null when it stayed. */
  readonly move: (move: NavMove, options?: MoveHighlightOptions) => number | null;
  /** One typeahead search per list. */
  readonly typeahead: React.RefObject<ReturnType<typeof createListboxTypeahead>>;
  /** Whether the last interaction was the keyboard's (a pointer move clears it), so a highlight can say which of the two moved it. */
  readonly keyboardActive: React.RefObject<boolean>;
  /** Forgets the highlight and the typeahead search. */
  readonly reset: () => void;
}
/** Brings `item` into view inside `scroller` (or the nearest ancestor that scrolls), keeping clear of whatever overlays its ends. */
export declare function scrollItemIntoView(item: HTMLElement, scroller: HTMLElement, insetTop?: number, insetBottom?: number): void;
/** One model of which option in a list is highlighted, with DOM focus (`Select`, `Menu`) or virtual focus (`Combobox`), plus the registry of its items. */
export declare function useListboxHighlight<Meta extends object = ListItemMeta>(options: ListHighlightOptions): ListHighlight<Meta>;
//#endregion