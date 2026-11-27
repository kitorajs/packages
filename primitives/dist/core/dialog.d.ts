import { OpenMethod } from "./open-change.js";
//#region src/core/dialog.d.ts
/** `modal` as the host writes it: `true` (default), `false`, or `"trap-focus"` (trapped, but the page stays scrollable and clickable). */
export type ModalMode = boolean | "trap-focus";
/** What an open layer does to the rest of the page and to focus, per `modal`. */
export interface LayerBehavior {
  /** Tab wraps inside the layer and focus that escapes is pulled back. */
  readonly trapFocus: boolean;
  /** The page scroll is locked while open. */
  readonly lockScroll: boolean;
  /** Everything outside the layer is `inert` and hidden from assistive technology. */
  readonly inertOutside: boolean;
  /** The layer renders an invisible full-screen shield behind the popup, so no press reaches the page. */
  readonly shield: boolean;
  /** Tab order continues from the trigger's place in the page into the portaled popup and back (a non-modal layer). */
  readonly preserveTabOrder: boolean;
  /** Moving focus out of the layer dismisses it (a non-modal layer: Tab away closes it). */
  readonly focusOutDismisses: boolean;
}
/**
 * The table: `true` traps, locks, hides and shields; `"trap-focus"` only traps; `false` does none of it and
 * lets focus leave (which dismisses). Pinned by `__tests__/dialog.test.ts`.
 */
export declare function layerBehavior(modal: ModalMode): LayerBehavior;
/**
 * Does this gesture dismiss? Escape always reaches the layer's `onOpenChange`; an outside press and a
 * focus-out are refused when the host set `disablePointerDismissal` (an alert dialog always does). Whether the
 * layer is the one the gesture belongs to is the dismiss-layer model's decision, made before this one.
 */
export declare function acceptsDismissal(reason: "escape-key" | "outside-press" | "focus-out", disablePointerDismissal: boolean): boolean;
/**
 * The default initial focus of a dialog: by touch the popup itself (so the on-screen keyboard does not pop up
 * for a first text field), otherwise its first tab stop.
 */
export declare function defaultInitialFocus(method: OpenMethod | ""): "popup" | "first";
/** What is known about the element a press landed on, for `outsidePressDismisses`. */
export interface OutsidePressFacts {
  /** The press is on the layer's own backdrop or its page-covering shield. */
  readonly onBackdrop: boolean;
  /** The pressed element contains the popup: the viewport that positions it, the body. */
  readonly containsPopup: boolean;
  /** The pressed element is the node the portal created (a wrapper, never a target a user means). */
  readonly isPortalNode: boolean;
}
/**
 * Which presses outside a layer dismiss it. A NON-modal layer (`modal` false): every one. A modal layer: only a
 * press on its own backdrop or shield, or on something that holds the popup (the viewport, the page body).
 * A press on anything else that is not in the popup (a menu, a popover or a toast that was opened from inside
 * the dialog and lives in a portal of its own) is that thing's business, never a dismissal of the dialog: inside by the React tree, or by being a node added to the body while the dialog was open.
 */
export declare function outsidePressDismisses(modal: ModalMode, facts: OutsidePressFacts): boolean;
//#endregion