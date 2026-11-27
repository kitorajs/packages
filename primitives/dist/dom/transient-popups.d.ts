//#region src/dom/transient-popups.d.ts
/** One open transient popup (a menu, a select, a popover): its regions and what it does on Escape and on a press outside. */
export interface TransientPopup {
  /** The regions inside the popup: the popup, its positioner, its trigger. Read at event time. */
  readonly regions: () => ReadonlyArray<Node | null | undefined>;
  /** Escape reached this popup. Return true when it closed (the key is then consumed), false to let it through. */
  readonly onEscape: (event: KeyboardEvent) => boolean;
  /** A press outside the popup. */
  readonly onOutsidePress: (event: PointerEvent) => void;
  readonly document?: Document;
}
/** Registers an open transient popup (newest last). Returns the unregister. */
export declare function attachTransientPopup(popup: TransientPopup): () => void;
/** Is any transient popup open in `doc`? A part that handles Escape below the document (a popover's React handler) lets the key travel up instead, so the popup closes first. */
export declare function hasTransientPopup(doc: Document): boolean;
/**
 * Offers an Escape to the newest open transient popup in `doc` before it reaches the document. A part that handles
 * Escape below the document (a popover's React handler) calls this when a tooltip or preview card is open: the
 * tooltip closes first, as it would from the document listener, and the part stops the key right there, so a
 * handler between the part and the document never sees a key that only closed the tooltip. Returns true when a
 * popup closed. The document listener skips an event offered here.
 */
export declare function dismissNewestTransientPopup(doc: Document, event: KeyboardEvent): boolean;
//#endregion