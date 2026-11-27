import { OverlayStack } from "./stack.js";
//#region src/core/keyboard-layers.d.ts
/** Structurally the keyboard kit's `LayerSource`. */
export interface KeyboardLayerSource {
  /** The top open entry's `name` (what keybinding rules write in `overlay`), else its id; `null` when nothing is open. */
  activeLayerId(): string | null;
  subscribe(listener: () => void): () => void;
}
/** A keyboard `LayerSource` over `stack`: the top active entry is the layer on top. */
export declare function keyboardLayerSource(stack: OverlayStack): KeyboardLayerSource;
//#endregion