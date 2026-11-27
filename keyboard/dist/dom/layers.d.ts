//#region src/dom/layers.d.ts
/** Which overlay is on top, for arbitration: rules whose `overlay` names it take part, the page's sit out. */
export interface LayerSource {
  /** The id of the overlay on top (a rule's `overlay` value), or `null` when the page is on top. Read on every key. */
  activeLayerId(): string | null;
  /** Called when the top changes, so the `overlayOpen` / `overlay` context keys follow without a key press. Optional. */
  subscribe?(listener: () => void): () => void;
}
/** A minimal stack: `push` an overlay id when it opens, call the returned function when it closes (in any order). */
export interface LayerStack extends LayerSource {
  push(id: string): () => void;
  /** Open ids, bottom first. */
  ids(): readonly string[];
  subscribe(listener: () => void): () => void;
}
/** Creates an empty layer stack. */
export declare function createLayerStack(): LayerStack;
//#endregion