import { Graph, Selection } from "./model.js";
//#region src/core/clipboard.d.ts
/** How far each paste is offset from the copied position, in flow units. */
export declare const PASTE_OFFSET = 32;
/** The selected nodes and only the edges with both ends among them, as a graph to keep as the clipboard. */
export declare function copySelection<D>(graph: Graph<D>, selection: Selection): Graph<D>;
/** The clip with fresh ids (unique against `into`), shifted by `offset`; the result is ready to append. */
export declare function prepareClip<D>(clip: Graph<D>, into: Graph<D>, offset: number): Graph<D>;
/**
 * Where copied nodes go and where paste reads them from: the clipboard seam.
 * The default keeps the clip in memory per controller; swap it to share one clip
 * between several canvases, persist it, or mirror it to the system clipboard.
 */
export interface FlowClipboard<D> {
  /** Stores a copied sub-graph (already cut down to the selection). */
  write(clip: Graph<D>): void;
  /** The last stored sub-graph, or null when nothing was copied yet. */
  read(): Graph<D> | null;
}
/** The default clipboard: one clip held in memory, private to whoever created it. */
export declare function memoryClipboard<D>(): FlowClipboard<D>;
//#endregion