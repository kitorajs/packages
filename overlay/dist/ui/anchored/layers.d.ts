import { OverlayLayer } from "../../core/vocabulary.js";
import "../../core/index.js";
//#region src/ui/anchored/layers.d.ts
/** The CSS variable per band and the value used when the theme does not define it. */
export declare const LAYER_VARIABLES: { readonly [L in OverlayLayer]: {
  readonly name: `--overlay-layer-${L}`;
  readonly fallback: number;
}; };
/** `z-index` for a band: `var(--overlay-layer-<band>, <fallback>)`. */
export declare function layerZIndex(layer: OverlayLayer): string;
/** Mark an element (a chat widget, a recording indicator) as usable above modals. */
export declare const PERSISTENT_ATTRIBUTE = "data-overlay-persistent";
/** Spread on an element to make it persistent: `<div {...persistentProps}>`. */
export declare const persistentProps: {
  readonly "data-overlay-persistent": "";
};
/** Every persistent region: kit-marked elements (the feedback toaster) and a host's sonner toaster (toasts stay outside the stack). */
export declare const PERSISTENT_SELECTOR = "[data-overlay-persistent], [data-sonner-toaster]";
/**
 * True when an event target sits inside a persistent element. A renderer
 * calls this before mapping the `outside-press` reason to `outside`, so clicking
 * a toast never dismisses the modal beneath it (O44).
 */
export declare function isPersistentTarget(target: EventTarget | null | undefined): boolean;
//#endregion