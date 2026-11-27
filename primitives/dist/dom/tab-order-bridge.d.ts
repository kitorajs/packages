//#region src/dom/tab-order-bridge.d.ts
/** Options for `bridgeTabOrder`. */
export interface BridgeTabOrderOptions {
  /**
   * The region sits in the page's flow (not at the end of the body), so a plain Tab from anywhere but the stop before the marker would walk
   * into it. Such a Tab (and a Shift+Tab backwards) goes past the region instead: it is entered from its trigger only. Default false.
   */
  readonly skipFromOutside?: boolean;
}
/**
 * Starts bridging; returns the stop. `marker` is where the portal sits in the React tree, `portal` the node its content lives in. A bridge
 * stands down while focus is inside a bridged region nested in its own: that region's own bridge decides (the innermost one acts).
 */
export declare function bridgeTabOrder(marker: Element, portal: Element, options?: BridgeTabOrderOptions): () => void;
//#endregion