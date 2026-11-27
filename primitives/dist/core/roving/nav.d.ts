//#region src/core/roving/nav.d.ts
/** Which arrows move in a 1D list: one axis, or all four (a wrapping toolbar or a radio group). */
export declare const ROVING_ORIENTATIONS: readonly ["vertical", "horizontal", "both"];
/** One of `ROVING_ORIENTATIONS`. */
export type RovingOrientation = (typeof ROVING_ORIENTATIONS)[number];
/** Text direction; `rtl` mirrors Left and Right so "next" is always reading order (K67). */
export declare const TEXT_DIRECTIONS: readonly ["ltr", "rtl"];
/** One of `TEXT_DIRECTIONS`. */
export type TextDirection = (typeof TEXT_DIRECTIONS)[number];
/**
 * What a disabled item does (K66): `skip` (menus, toolbars: navigation steps
 * over it) or `focusable` (listboxes and grids per WAI-ARIA: it takes focus so
 * a screen reader can announce it, but cannot be activated).
 */
export declare const DISABLED_POLICIES: readonly ["skip", "focusable"];
/** One of `DISABLED_POLICIES`. */
export type DisabledPolicy = (typeof DISABLED_POLICIES)[number];
/** Every move a key can mean; 1D uses the first six, a grid all but `next` / `prev`. */
export declare const NAV_MOVES: readonly ["next", "prev", "first", "last", "pageNext", "pagePrev", "up", "down", "left", "right", "rowStart", "rowEnd", "gridStart", "gridEnd"];
/** One of `NAV_MOVES`. */
export type NavMove = (typeof NAV_MOVES)[number];
/** The parts of a key event navigation reads; a DOM `KeyboardEvent` fits. */
export interface NavKey {
  readonly key: string;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
  readonly altKey?: boolean;
  readonly shiftKey?: boolean;
}
/** How many items PageUp / PageDown jump in a list when the host gives no page size. */
export declare const DEFAULT_PAGE_SIZE = 10;
/** How many rows PageUp / PageDown jump in a grid when the host gives none. */
export declare const DEFAULT_PAGE_ROWS = 5;
/** Typeahead buffer lifetime: WAI-ARIA's listbox example and React Aria both use about half a second. */
export declare const DEFAULT_TYPEAHEAD_TIMEOUT_MS = 500;
/** `listMove` options. */
export interface ListMoveOptions {
  /** Default `vertical`. */
  readonly orientation?: RovingOrientation;
  readonly dir?: TextDirection;
  /** Whether Home and End move (default true); an input that keeps focus (K62) wants them for its caret. */
  readonly homeEnd?: boolean;
}
/** The move a key means in a 1D list (K63), or `null` when it is not a navigation key. */
export declare function listMove(event: NavKey, options?: ListMoveOptions): NavMove | null;
/** `gridMove` options. */
export interface GridMoveOptions {
  readonly dir?: TextDirection;
}
/** The move a key means in a 2D grid (K64): arrows by cell, Home / End by row, Ctrl+Home / End to the corners. */
export declare function gridMove(event: NavKey, options?: GridMoveOptions): NavMove | null;
/** The collection navigation walks: how many items, and which are disabled. Virtual lists answer for unmounted items too. */
export interface NavCollection {
  readonly count: number;
  readonly isDisabled?: (index: number) => boolean;
  /** Default `skip`. */
  readonly disabled?: DisabledPolicy;
}
/** `listIndex` options. */
export interface ListIndexOptions extends NavCollection {
  /** Wrap from the last item to the first and back (default false). */
  readonly loop?: boolean;
  /** PageUp / PageDown jump (default `DEFAULT_PAGE_SIZE`). */
  readonly pageSize?: number;
}
/**
 * Where `move` lands from `current` in a 1D list (K63, K66). `current` is -1
 * when nothing is active yet: `next` then lands on the first item, `prev` on
 * the last. Returns `null` for no move; never an index outside `0 … count - 1`.
 */
export declare function listIndex(move: NavMove, current: number, options: ListIndexOptions): number | null;
/** `gridIndex` options. Items fill rows left to right (in reading order), `columns` per row; the last row may be short. */
export interface GridIndexOptions extends NavCollection {
  readonly columns: number;
  /**
   * Left / Right cross row ends into the next / previous row, in reading order
   * (a media grid or a wrapping card list); default false (a data grid stops at
   * the row's edge, per WAI-ARIA).
   */
  readonly flow?: boolean;
  /** Wrap past the first / last row (Up / Down) and, with `flow`, past the first / last item; default false. */
  readonly loop?: boolean;
  /** PageUp / PageDown jump this many rows (default `DEFAULT_PAGE_ROWS`). */
  readonly pageRows?: number;
}
/**
 * Where `move` lands from `current` in a 2D grid (K64, K66). Up / Down keep the
 * column, stepping over disabled cells in that column; Down into a short last
 * row lands on its last item (the cell below does not exist). `null` = no move.
 */
export declare function gridIndex(move: NavMove, current: number, options: GridIndexOptions): number | null;
/** `createTypeahead` options. */
export interface TypeaheadOptions {
  /** Buffer lifetime after the last key, default `DEFAULT_TYPEAHEAD_TIMEOUT_MS`. */
  readonly timeout?: number;
  /** Injected clock (no timers here), default `Date.now`. */
  readonly now?: () => number;
}
/** What typeahead searches: the collection plus each item's label. */
export interface TypeaheadCollection extends NavCollection {
  readonly labelAt: (index: number) => string;
}
/** Type-to-jump state (K65): one per list. */
export interface Typeahead {
  /** Feeds one typed character; returns the index to move to, or `null` when nothing matches. */
  next(char: string, current: number, collection: TypeaheadCollection): number | null;
  /** The characters typed so far (empty after the timeout). */
  buffer(): string;
  reset(): void;
}
/**
 * A single printable character with no Ctrl, Meta or Alt: a typeahead key. A
 * space only continues a search already in progress (alone it activates).
 */
export declare function isTypeaheadKey(event: NavKey, buffer: string): boolean;
/**
 * Typeahead per WAI-ARIA: characters typed within `timeout` of each other build
 * a prefix searched from the current item; the same character repeated cycles
 * through the items starting with it. Matching is case-insensitive and wraps.
 */
export declare function createTypeahead(options?: TypeaheadOptions): Typeahead;
//#endregion