import { DisabledPolicy, RovingOrientation, TextDirection } from "./nav.js";
//#region src/roving/dom.d.ts
/** The default item marker of the DOM source. */
export declare const ROVING_ITEM_ATTR = "data-roving-item";
/** An optional label for typeahead when the text content is not the label. */
export declare const ROVING_LABEL_ATTR = "data-roving-label";
/** Set on the active item in `activedescendant` mode, for styling (the item never takes focus). */
export declare const ROVING_ACTIVE_ATTR = "data-active";
/** The dom layer's owned-keys attribute (`@kitora/keyboard` `OWNS_ATTR`), named here to keep this entry import-free. */
export declare const KEYBOARD_OWNS_ATTR = "data-kb-owns";
/** How focus is shown: real focus moving between items, or a highlighted item while focus stays on `keyTarget`. */
export declare const ROVING_MODES: readonly ["tabindex", "activedescendant"];
/** One of `ROVING_MODES`: `tabindex` moves real focus, `activedescendant` highlights while focus stays put. */
export type RovingMode = (typeof ROVING_MODES)[number];
/** One axis (or both) of a list, or rows and columns of a grid. */
export declare const ROVING_LAYOUTS: readonly ["list", "grid"];
/** One of `ROVING_LAYOUTS`: a one-axis list or a grid of rows and columns. */
export type RovingLayout = (typeof ROVING_LAYOUTS)[number];
/** The focusable element types; `focus()` and `tabIndex` exist on both. */
export type FocusTarget = Element & HTMLOrSVGElement;
/** True for an element node from any realm (no `instanceof`, so iframe nodes count). */
export declare function isElementTarget(value: unknown): value is Element;
/** True for a key event from any realm (`instanceof KeyboardEvent` fails for an iframe's events). */
export declare function isKeyboardEvent(event: Event): event is KeyboardEvent;
/** True for an element that can take focus (`focus()` and `tabIndex`), from any realm. */
export declare function isFocusTarget(value: Element | null | undefined): value is FocusTarget;
/**
 * The items, by index (K61–K67 for virtual lists). Every method answers for
 * unmounted items too, except `elementAt` and `mounted`, which see only what is
 * in the DOM.
 */
export interface RovingSource {
  count(): number;
  /** The mounted element of item `index`, or `null` when it is not in the DOM. */
  elementAt(index: number): FocusTarget | null;
  /**
   * Every mounted item with its index, in one pass. Optional, but give it for a
   * large or virtual list: the binding re-applies `tabindex` /
   * `data-active` to the mounted items on every DOM mutation, and without this
   * it has to ask `elementAt` for each of `count()` indexes (O(count) lookups
   * per apply, so a 5,000-row virtual list paid 5,000 queries to touch the 50
   * rows on screen). With it, an apply costs O(mounted).
   */
  mounted?(): Iterable<readonly [index: number, element: FocusTarget]>;
  /** The index of a mounted item element (or an element inside one), -1 when it is none. */
  indexOf(element: Element): number;
  isDisabled?(index: number): boolean;
  /** Typeahead text (K65). */
  labelAt?(index: number): string;
  /** Scrolls item `index` into view; a virtualiser mounts it on its next render. */
  reveal?(index: number): void;
  /** A stable id of item `index`; with `indexOfId`, tells a deletion from an unmount (K74). */
  idAt?(index: number): string | undefined;
  indexOfId?(id: string): number;
}
/** `createRoving` options. */
export interface RovingOptions {
  /**
   * How focus is shown: real focus on the items, or a highlighted item while focus stays on `keyTarget`.
   * @default "tabindex"
   */
  readonly mode?: RovingMode;
  /**
   * Whether the items form a list or a grid.
   * @default "list"
   */
  readonly layout?: RovingLayout;
  /**
   * Which arrows move in a list.
   * @default "vertical"
   */
  readonly orientation?: RovingOrientation;
  /**
   * Text direction; `auto` reads the nearest `dir` attribute, then the computed `direction`.
   * @default "auto"
   */
  readonly dir?: TextDirection | "auto";
  /**
   * Whether to wrap at the ends.
   * @default false
   */
  readonly loop?: boolean;
  /**
   * Grid only: whether Left / Right continue into the next / previous row.
   * @default false
   */
  readonly flow?: boolean;
  /**
   * Grid only: columns per row, or `auto` to count the container's `grid-template-columns` tracks.
   * @default "auto"
   */
  readonly columns?: number | "auto" | (() => number);
  /** List: items per PageUp / PageDown; grid: rows per page. */
  readonly pageSize?: number;
  /**
   * How disabled items are treated by the arrow keys.
   * @default "skip"
   */
  readonly disabled?: DisabledPolicy;
  /** Type to jump (K65); default true in `tabindex` mode, false in `activedescendant` mode (the input takes the letters). */
  readonly typeahead?: boolean | {
    readonly timeout?: number;
  };
  /** Whether Home / End move; default true, false suits an input that keeps focus. */
  readonly homeEnd?: boolean;
  /** The items; default: the container's `[data-roving-item]` elements in document order. */
  readonly source?: RovingSource;
  /** `activedescendant` mode: the element that keeps focus and receives the keys (default the container). */
  readonly keyTarget?: FocusTarget;
  /** The index active at start (default the first landable item). */
  readonly initial?: number;
  /**
   * Whether to write the nav keys into `data-kb-owns` on the key target so the global dispatcher yields them.
   * @default true
   */
  readonly ownKeys?: boolean;
  /**
   * Whether to recover focus when the focused item is deleted (K74).
   * @default true
   */
  readonly recover?: boolean;
  /** Called when the active item changes, with its index. */
  readonly onActiveChange?: (index: number) => void;
  /** Enter on the active item. */
  readonly onActivate?: (index: number, event: KeyboardEvent) => void;
  /**
   * The typeahead clock.
   * @default `Date.now`
   */
  readonly now?: () => number;
}
/** A live roving binding. */
export interface Roving {
  /** The active index, -1 when the collection is empty. */
  active(): number;
  /** Makes `index` active; with `focus`, moves focus to it (revealing it first when it is not mounted). */
  setActive(index: number, options?: {
    readonly focus?: boolean;
  }): void;
  /** Re-applies `tabindex` / `aria-activedescendant` after the host re-rendered (also run on every DOM mutation). */
  sync(): void;
  destroy(): void;
}
/** The default source: the container's marked items, read fresh on every call (the host may re-render at will). */
export declare function domRovingSource(container: Element, selector?: string): RovingSource;
/**
 * The mounted items of `source` with their indexes: its `mounted()` when it has
 * one, else every index asked through `elementAt` (the O(count) fallback that
 * keeps a source written before `mounted` existed working unchanged).
 */
export declare function mountedItems(source: RovingSource): Iterable<readonly [number, FocusTarget]>;
/** The text direction at `el`: the nearest `dir` attribute, else the computed style, else `ltr`. */
export declare function directionOf(el: Element): TextDirection;
/** Columns of a CSS grid container, counted from its resolved `grid-template-columns` (the media grid's rule). */
export declare function gridColumnsOf(el: Element): number;
/** Binds roving focus to `container`; see the file header. Call `destroy()` to remove every listener and attribute it set. */
export declare function createRoving(container: FocusTarget, options?: RovingOptions): Roving;
//#endregion