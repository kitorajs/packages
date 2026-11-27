import { DismissLayers } from "../core/dismiss-layers.js";
//#region src/dom/dismiss-layers-dom.d.ts
/** What a layer gives the dispatcher. All optional: a layer may only want to mark regions. */
export interface LayerRegistration {
  /** The regions that count as inside the layer: popup, trigger, backdrop, anything a press on must not dismiss. Read at event time, so refs are current. */
  readonly regions: () => ReadonlyArray<Node | null | undefined>;
  /** Escape while this layer is the top-most active one. The layer decides what that does (close, refuse, step back). */
  readonly onEscape?: (event: KeyboardEvent) => void;
  /**
   * The platform's close request (the Android back gesture, a `CloseWatcher`) while this layer is the top-most active layer that has this
   * handler. A layer without it never receives the request and never makes the document create a watcher; a layer above it that does
   * not listen does not stop the request from reaching it (Base UI's drawer closes on back with a popover open over it).
   */
  readonly onCloseRequest?: (event: Event) => void;
  /** A press outside this layer and its child layers while it is the top-most active one. */
  readonly onOutsidePress?: (event: PointerEvent | MouseEvent) => void;
  /** Focus moved outside this layer and its child layers (Tab out of a non-modal popover) while it is the top-most active one. Not called for presses (their focus change is part of the press) nor for focus guards. */
  readonly onFocusOut?: (event: FocusEvent) => void;
  /** A target that never counts as an outside press (a persistent toast region the host keeps usable). */
  readonly ignoreOutside?: (target: Element) => boolean;
  /**
   * Did `event` pass through this layer's popup in the REACT tree (a portal descendant counts, wherever its DOM
   * is)? Asked for a press and for a focus change, after React's capture handlers ran; true makes the gesture
   * inside this layer, as a press in its region is. `useDismissLayer` answers from `onPointerDownCapture` and
   * `onFocusCapture` marks on the popup.
   */
  readonly insideReactTree?: (event: Event) => boolean;
  /** The document the layer lives in (an iframe's); default the global document. */
  readonly document?: Document;
}
/**
 * Is `target` inside layer `id`: in its own regions or in the regions of any layer nested in it? This is
 * the "inside this layer?" decision, public so a part can ask it for its own events (a focus-out, a
 * pointer-up) with the same rule the press listener uses.
 */
export declare function isInsideLayer(layers: DismissLayers<string>, id: string, target: Node | null): boolean;
/** Did `event` pass through the popup of layer `id` or of a layer nested in it, in the React tree? (After React's capture handlers ran: see `afterCapture`.) */
export declare function isEventInsideLayer(layers: DismissLayers<string>, id: string, event: Event): boolean;
/**
 * Wires one layer of `layers` (which must already hold it) to the DOM: its regions, its handlers and the
 * shared document listeners. Returns the unregister. Does not add the layer to the model: whoever owns
 * the layer does (the overlay stack for its entries, `useDismissLayer` for a standalone part).
 */
export declare function attachLayerDom(layers: DismissLayers<string>, id: string, registration: LayerRegistration): () => void;
//#endregion