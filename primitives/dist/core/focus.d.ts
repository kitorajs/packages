//#region src/core/focus.d.ts
/** Somewhere focus can return to. The DOM layer wraps an element; tests and other renderers use plain objects. */
export interface FocusTarget {
  /** False when the element is gone (row deleted, menu unmounted) or not focusable right now. */
  isAvailable(): boolean;
  focus(): void;
}
/** What a Tab press inside a trap should do: let the browser move focus (`native`) or take it to `first`, `last` or the trap's container itself. */
export type TabMove = "native" | "first" | "last" | "container";
/** What `tabMove` needs to decide where a Tab press inside a trap goes. */
export interface TabMoveInput {
  /** How many tab stops the trap holds. */
  readonly count: number;
  /** Index of the focused element among those stops; -1 when focus is on something that is not a stop (the container, a tabindex=-1 element). */
  readonly index: number;
  /** Shift+Tab. */
  readonly backwards: boolean;
}
/**
 * The Tab wrap rule: Tab on the last stop goes to the first, Shift+Tab on the first goes to the last, and
 * focus that sits on a non-stop (the container after an open) enters at the first stop going forward and
 * at the last going back. An empty trap keeps focus on its container. Every other press is the browser's.
 */
export declare function tabMove({ count, index, backwards }: TabMoveInput): TabMove;
/** The first target that is available now, or null. The shared half of every "walk to where focus should go" list. */
export declare function firstAvailableTarget(candidates: readonly (FocusTarget | null | undefined)[]): FocusTarget | null;
//#endregion