//#region src/core/dismiss-layers.d.ts
/** One layer as `add` takes it. */
export interface DismissLayerOptions<Id extends string = string> {
  /** The layer this one is nested in. It may be added later (see rule 3). Default: a root layer. */
  readonly parentId?: Id | null;
  /** Default true. An inactive layer is in the tree (it can be a parent) but wins no gesture. */
  readonly active?: boolean;
}
/** The framework-free layer tree. Generic over the id type so the overlay stack keeps its `overlay-…` ids. */
export interface DismissLayers<Id extends string = string> {
  /** Adds a layer on top. Throws on a duplicate id and on a parent chain that loops back to the layer: both are wiring bugs worth failing loudly. */
  add(id: Id, options?: DismissLayerOptions<Id>): void;
  /** Moves a layer under another parent (or to the root) without touching its place, activity or children. Throws when the new parent chain loops back to the layer. Unknown id: no-op. */
  setParent(id: Id, parentId: Id | null): void;
  /** Flips a layer's active flag. Activating an inactive layer moves it on top (rule 1). Unknown id: no-op. */
  setActive(id: Id, active: boolean): void;
  /** Removes the layer and its whole subtree. Unknown id: no-op. */
  remove(id: Id): void;
  has(id: Id): boolean;
  isActive(id: Id): boolean;
  parentOf(id: Id): Id | null;
  /** The top-most active layer (a child above its parent), optionally among those matching `filter`. */
  top(filter?: (id: Id) => boolean): Id | null;
  /** True when `id` is the top-most active layer. */
  isTop(id: Id): boolean;
  /** The layer and every layer nested in it, deepest-and-latest first, the layer itself last. Empty for an unknown id. */
  subtree(id: Id): readonly Id[];
  /** The layer's ancestors, nearest first. */
  ancestors(id: Id): readonly Id[];
  /** True when `id` is `ancestorId` or nested anywhere below it. */
  isWithin(id: Id, ancestorId: Id): boolean;
  /** Every layer, in activation order (bottom first). */
  ids(): readonly Id[];
  /** Called after every change. Returns the unsubscribe. */
  subscribe(listener: () => void): () => void;
}
/** Creates one model. One per overlay stack; a module-level default serves standalone parts (`react/`). */
export declare function createDismissLayers<Id extends string = string>(): DismissLayers<Id>;
/**
 * The outside-press decision for ONE layer: is a press outside it? A press is inside a layer when it is
 * inside the layer's own region or the region of any layer nested in it, so a popover portaled out of a
 * dialog never counts as "outside the dialog". `isInsideRegion` answers for a single layer id (the DOM
 * layer checks element containment); this function owns the nesting rule.
 */
export declare function isOutsidePress<Id extends string>(layers: DismissLayers<Id>, id: Id, isInsideRegion: (id: Id) => boolean): boolean;
/** The layer an outside press goes to: the top-most active layer when the press is outside it, else null (the press was inside the top layer or its children, so nothing dismisses). */
export declare function outsidePressTarget<Id extends string>(layers: DismissLayers<Id>, isInsideRegion: (id: Id) => boolean): Id | null;
/** The layer an Escape goes to: the top-most active layer. A layer behind it never sees the key. */
export declare function escapeTarget<Id extends string>(layers: DismissLayers<Id>): Id | null;
//#endregion