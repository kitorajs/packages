//#region src/core/model.d.ts
/** The fields the kit reads from an item; a host's item type extends this with its own. */
export interface CollectionItem<Self> {
  /** Unique within the collection; the selection value. */
  readonly id: string;
  /** Visible text, the accessible name, and what typeahead and filtering match. */
  readonly label: string;
  readonly disabled?: boolean;
  /** Extra words filtering matches besides the label ("fr" for France). */
  readonly keywords?: readonly string[];
  /** Nested items (trees, submenus, cascades). */
  readonly children?: readonly Self[];
  /** True when the item has children that are not loaded yet (async trees and cascades). */
  readonly hasChildren?: boolean;
}
/** Marks a node as a section rather than an item. */
export declare const SECTION_KIND = "section";
/** A labelled group of items (APG `group` in a listbox, a labelled group in a menu). */
export interface Section<T> {
  readonly kind: typeof SECTION_KIND;
  readonly id: string;
  /** Heading shown above the items; empty draws a separator only. */
  readonly label: string;
  readonly items: readonly T[];
}
/** What a collection is built from: items, sections, or a mix of both. */
export type CollectionNode<T> = T | Section<T>;
/** Builds a section node. */
export declare function section<T>(id: string, label: string, items: readonly T[]): Section<T>;
/** True when `node` is a section. */
export declare function isSection<T>(node: CollectionNode<T>): node is Section<T>;
/** True when an item can be opened: it has children, loaded or not. */
export declare function isBranch<T extends CollectionItem<T>>(item: T): boolean;
/** One rendered row: a section heading or an item at some depth. */
export type CollectionRow<T> = {
  readonly kind: "header";
  readonly key: string;
  readonly section: Section<T>;
  readonly first: boolean;
} | {
  readonly kind: "item";
  readonly key: string;
  readonly item: T;
  /** 1-based (`aria-level`). */
  readonly level: number;
  readonly parentId: string | null;
  readonly sectionId: string | null;
  readonly branch: boolean;
  readonly expanded: boolean;
  /** 1-based position among siblings, and the sibling count (`aria-posinset`, `aria-setsize`). */
  readonly posinset: number;
  readonly setsize: number;
  /** Position among the item rows only (headers skipped): the roving index. */
  readonly index: number;
};
/** An item row. */
export type ItemRow<T> = Extract<CollectionRow<T>, {
  kind: "item";
}>;
/** Options for `flatten`. */
export interface FlattenOptions {
  /** Branches whose children are shown; none by default, so a list ignores children. */
  readonly expanded?: ReadonlySet<string>;
}
/**
 * The visible rows in document order: section headers, then items, with the
 * children of expanded branches right after their parent. This is what a
 * listbox, menu or tree draws, and what a virtual window slices.
 */
export declare function flatten<T extends CollectionItem<T>>(nodes: readonly CollectionNode<T>[], options?: FlattenOptions): CollectionRow<T>[];
/** Only the item rows (the roving order). */
export declare function itemRows<T>(rows: readonly CollectionRow<T>[]): ItemRow<T>[];
/** Every item in the collection, depth first, sections opened. */
export declare function allItems<T extends CollectionItem<T>>(nodes: readonly CollectionNode<T>[]): T[];
/** The item with `id`, anywhere in the collection, or null. */
export declare function findItem<T extends CollectionItem<T>>(nodes: readonly CollectionNode<T>[], id: string): T | null;
/** The chain of items from a root down to `id` (inclusive); empty when `id` is not there. */
export declare function pathTo<T extends CollectionItem<T>>(nodes: readonly CollectionNode<T>[], id: string): T[];
/** A run of item rows under one section heading (`section` null for loose items). */
export interface RowBlock<T> {
  readonly key: string;
  readonly section: Section<T> | null;
  /** True for the first block, which draws no separator above it. */
  readonly first: boolean;
  readonly rows: readonly ItemRow<T>[];
}
/**
 * Groups flat rows into blocks for `role="group"` wrappers: each header starts
 * a block holding the items under it. With `grouped: false` (a virtual window,
 * where rows stay flat) the items after a header become loose blocks instead.
 */
export declare function groupRows<T>(rows: readonly CollectionRow<T>[], grouped?: boolean): RowBlock<T>[];
//#endregion