import { DismissLayers } from "../core/dismiss-layers.js";
import { ReactNode } from "react";
//#region src/react/dismiss-layer.d.ts
/** The dismiss-layer model the parts below register in; the shared default model when no provider is above. */
export declare const DismissLayersContext: import("react").Context<DismissLayers<string>>;
/** The nearest enclosing layer in the REACT tree, which crosses portals: the parent of a layer that mounts below it. */
export declare const DismissLayerContext: import("react").Context<string | null>;
/** Supplies the model the parts below register in (an `OverlayProvider` passes its stack's). */
export declare function DismissLayersProvider({ layers, children }: {
  /** The model the parts below register their layers in. */
  readonly layers: DismissLayers<string>;
  /** The parts that register in it. */
  readonly children?: ReactNode;
}): ReactNode;
/** Which gesture reached the layer: Escape, a press outside, focus moving out, or the platform's close request. */
export type DismissReason = "escape" | "outside-press" | "focus-out" | "close-watcher";
/** What `useDismissLayer` takes: the open state, the regions that count as inside, and which gestures reach `onDismiss`. */
export interface UseDismissLayerOptions {
  /** Whether the layer is open. An owned layer is active while true and wins no gesture while false. */
  readonly open: boolean;
  /** The layer id. Default: generated. When the model already holds it the layer is adopted, not added. */
  readonly id?: string;
  /** The model. Default: the nearest provider's, else the shared default. */
  readonly layers?: DismissLayers<string>;
  /** The parent layer. Default: the enclosing layer in the React tree. `null` forces a root layer. */
  readonly parentId?: string | null;
  /** The regions that count as inside: the popup, its trigger, a backdrop. Read at event time. */
  readonly elements: () => ReadonlyArray<Node | null | undefined>;
  /** The gesture reached this layer as the top-most one and was not ignored. The layer decides what it does. */
  readonly onDismiss?: (reason: DismissReason, event: Event) => void;
  /** Escape reaches `onDismiss`. Default true. False still stops the key from reaching a layer behind this one. */
  readonly escapeKey?: boolean;
  /** An outside press reaches `onDismiss`. Default true. False still stops the press from reaching a layer behind. */
  readonly outsidePress?: boolean;
  /** Focus moving outside the layer (and its child layers) reaches `onDismiss` as `focus-out`. Default false: a modal traps focus instead; a non-modal popover turns this on. */
  readonly focusOut?: boolean;
  /**
   * Take the platform's close request (the Android back gesture, `window.CloseWatcher`) while this is the top-most layer that does: `onDismiss`
   * hears `"close-watcher"`. Default false: a layer that does not ask is never created a watcher for. Base UI's drawer asks; no other part does.
   */
  readonly closeWatcher?: boolean;
  /** Targets that never count as an outside press (persistent toast regions). */
  readonly ignoreOutside?: (target: Element) => boolean;
  /**
   * Only mark regions: the layer is never active, so it wins no Escape and no press, and what lands inside its
   * regions counts as inside the enclosing layer (rule 3 of the model). A tooltip or a preview card is this: it answers to
   * its own gestures (`dom/transient-popups`), yet its content is part of the interaction of whatever layer holds its trigger.
   */
  readonly passive?: boolean;
  /**
   * The document the layer lives in: the popup's `ownerDocument`, which differs from the page's for a popup portaled
   * into an iframe. Default: the global document. May arrive after the first render (the popup mounts later): the
   * layer moves its listeners and keeps its place, activity and children.
   */
  readonly document?: Document;
}
/** What `onPointerDownCapture`, `onClickCapture` and `onFocusCapture` take: React's synthetic event, of which only the native one matters. */
export interface ReactTreeEvent {
  readonly nativeEvent: Event;
}
/** Props that mark the gestures passing through a popup as inside its layer. Merge them onto the popup element. */
export interface ReactTreeProps {
  /** Marks a press that starts inside the popup's React tree as inside the layer. */
  readonly onPointerDownCapture: (event: ReactTreeEvent) => void;
  /** Marks a click inside the popup's React tree as inside the layer. */
  readonly onClickCapture: (event: ReactTreeEvent) => void;
  /** Marks focus landing inside the popup's React tree as inside the layer. */
  readonly onFocusCapture: (event: ReactTreeEvent) => void;
}
/** One registered layer: its id and model, whether it is on top, and the props that mark its React tree as inside. */
export interface DismissLayerHandle {
  readonly id: string;
  readonly layers: DismissLayers<string>;
  /** True while this layer is the top-most active one. Read at call time (event handlers, a trap's `isActive`). */
  isTop(): boolean;
  /** True when `node` is inside this layer or any layer nested in it. */
  contains(node: Node | null): boolean;
  /** True when `event` (a press or a focus change) passed through the popup of this layer or a nested one in the React tree. Meaningful once React's capture handlers ran. */
  containsEvent(event: Event): boolean;
  /** Put these on the popup element: they mark the press and focus events that pass through it, portal descendants included. */
  readonly reactTreeProps: ReactTreeProps;
}
/** Registers a popup as a layer of the dismiss-layer model and routes Escape, outside presses, focus-out and close requests to its `onDismiss` when it is the top-most layer. */
export declare function useDismissLayer(options: UseDismissLayerOptions): DismissLayerHandle;
/** Makes `layer` the parent of every layer that mounts below it in the React tree, portals included. */
export declare function LayerParentProvider({ layer, children }: {
  /** The layer that becomes the parent. */
  readonly layer: DismissLayerHandle;
  /** The parts whose layers nest in it. */
  readonly children?: ReactNode;
}): ReactNode;
//#endregion