//#region src/dom/keep-alive.d.ts
/** The attribute every panel element carries, valued with the panel id. */
export declare const PANEL_ATTR = "data-dock-panel";
/** Keeps one live element per panel and moves it between group bodies, so content survives moves (keep-alive). */
export interface PanelHost {
  /** The panel's element, created on first use; stable for the panel's lifetime. */
  elementFor(panel: string): HTMLElement;
  /** Appends the panel's element to `container` (a group body), moving it if it lives elsewhere. */
  attach(panel: string, container: Element): void;
  /** Removes and forgets the panel's element (the panel closed). */
  release(panel: string): void;
  /** Ids with a live element. */
  ids(): readonly string[];
  /** Moves the panel's element into the parking element (connected, hidden); a no-op before `setParking`. */
  park(panel: string): void;
  /** The dock's hidden parking element; null when it unmounts. */
  setParking(el: Element | null): void;
}
/** True when this document can move a node without reloading its iframes (`Element.prototype.moveBefore`, DK85). */
export declare function supportsStatePreservingMove(doc: Document): boolean;
/** A host for one dock, creating elements in `doc` (the opener's document by default). */
export declare function createPanelHost(doc: Document): PanelHost;
//#endregion