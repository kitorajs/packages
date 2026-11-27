//#region src/react/useItemRegistry.d.ts
/** One registered item: its element and what it said about itself. */
export interface RegisteredItem<E extends HTMLElement, M = undefined> {
  readonly element: E;
  readonly meta: M;
}
/** The registry a group creates and its items register with. */
export interface ItemRegistry<E extends HTMLElement, M = undefined> {
  /** Registered items in document order (the state: changing it re-renders the group). */
  readonly entries: readonly RegisteredItem<E, M>[];
  /** The elements of {@link entries}. */
  readonly elements: readonly E[];
  /** The items read now, without subscribing and sorted again from the DOM (for event handlers: children may have moved without registering). */
  readonly getEntries: () => readonly RegisteredItem<E, M>[];
  /** The elements of {@link getEntries}. */
  readonly getElements: () => readonly E[];
  /** Add `element` with its `meta` (registering the same element again replaces its meta); returns the function that removes it. */
  readonly register: (element: E, meta: M) => () => void;
}
//#endregion