import { FocusTarget } from "../core/focus.js";
import { InitialFocus, ReturnFocus } from "../dom/focus-trap.js";
import { DismissLayerHandle } from "./dismiss-layer.js";
//#region src/react/focus-trap.d.ts
/** What `useFocusTrap` takes: the container, whether it traps Tab, where focus starts and returns, and the layer it belongs to. */
export interface UseFocusTrapOptions {
  /** The trap runs while true. Pass the open flag, or `mounted` to hold focus through an exit animation. */
  readonly enabled: boolean;
  /** The popup element (state, not a ref, so the trap starts when it mounts). */
  readonly container: HTMLElement | null;
  /** True (default): Tab wraps and escaping focus is pulled back. False: initial and return focus only (a non-modal popover). */
  readonly trap?: boolean;
  readonly initialFocus?: InitialFocus;
  readonly returnFocus?: ReturnFocus;
  /** Where focus goes when the picked target and the element focused at the start are both gone (a dialog's trigger). */
  readonly returnFocusFallback?: () => HTMLElement | FocusTarget | null | undefined;
  /** Focus outside the container that this accepts is not pulled back (a node something else added to the body). What the layer's own React tree renders elsewhere is accepted through the layer's mark, with no option. */
  readonly accepts?: (node: Node) => boolean;
  /** The layer this trap belongs to, for pausing under a layer above it and for child-layer containment. */
  readonly layer?: DismissLayerHandle;
}
/** Traps focus in a mounted container while `enabled`: focuses inside, wraps Tab, and returns focus when it stops. Pass the layer to pause under a layer above it. */
export declare function useFocusTrap(options: UseFocusTrapOptions): void;
//#endregion