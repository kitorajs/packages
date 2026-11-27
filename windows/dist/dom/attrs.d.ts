import { ResizeEdge } from "../core/vocabulary.js";
//#region src/dom/attrs.d.ts
/** On a window element: its window id. Written by `mount`; read by the hit test. */
export declare const WINDOW_ATTR = "data-window-id";
/** On the title bar: a press here moves the window (W1). */
export declare const TITLEBAR_ATTR = "data-window-titlebar";
/** Any other drag region inside a window: a toolbar, a frameless window's own area (W2, W124). */
export declare const DRAG_REGION_ATTR = "data-window-drag";
/** Opt-out: a press inside an element carrying it never starts a move, whatever the element is (W4). */
export declare const NO_DRAG_ATTR = "data-window-no-drag";
/** On a resize grip: its edge, one of `RESIZE_EDGES` (W6). The binding creates eight unless told not to. */
export declare const EDGE_ATTR = "data-window-edge";
/** Mirrors the window's state (`normal`, `snapped`, …) so CSS can hide grips on a maximised window. */
export declare const STATE_ATTR = "data-window-state";
/** Present on the focused window (styling hook). */
export declare const FOCUSED_ATTR = "data-window-focused";
/** `"false"` when the window cannot be resized: CSS hides its grips. */
export declare const RESIZABLE_ATTR = "data-window-resizable";
/** On a window while a gesture runs: `move` or `resize`. */
export declare const GESTURE_ATTR = "data-window-gesture";
/** The snap ghost the binding draws during a move (W37's plain form; the ui layer draws the styled one). */
export declare const SNAP_PREVIEW_ATTR = "data-window-snap-preview";
/** The full-desktop shield laid over iframes during a gesture (W105). */
export declare const SHIELD_ATTR = "data-window-shield";
/** Marks the binding's one injected `<style>` per document or shadow root. */
export declare const BASE_STYLE_ATTR = "data-window-base-style";
/** The gesture kinds a window can be in. */
export declare const GESTURE_KINDS: readonly ["move", "resize"];
/** A gesture kind, one of `GESTURE_KINDS`. */
export type GestureKind = (typeof GESTURE_KINDS)[number];
/** Resize cursor per grip (W16): the CSS bidirectional cursors, so the arrow matches the axis on every platform. */
export declare const EDGE_CURSORS: { readonly [E in ResizeEdge]: string; };
/**
 * Grip band on a fine pointer, in px (W7): eight times a 1 px border, the width
 * the OSes use for their invisible resize borders. The band lies INSIDE the
 * window box because `contain: paint` (W117) clips anything outside it.
 */
export declare const FINE_GRIP_PX = 8;
/** Grip band on a coarse pointer (W106): a fingertip is ~10 mm, so the band doubles. */
export declare const COARSE_GRIP_PX = 16;
/** A corner grip is this many bands long along each edge, so corners are easy to hit (W6). */
export declare const CORNER_GRIP_FACTOR = 2;
/** Media query that selects the coarse band. */
export declare const COARSE_POINTER_QUERY = "(pointer: coarse)";
/** Two presses on a drag region within this many ms are a double-click (W22). The OS defaults sit at 400–500 ms. */
export declare const DOUBLE_CLICK_MS = 500;
/** …and within this many px of each other; further apart they are two separate clicks. */
export declare const DOUBLE_CLICK_SLOP_PX = 6;
/**
 * The z-index of the shield: above every window on the desktop (window z-indexes
 * are bounded to base + count, W64), so an iframe under the pointer never takes
 * the gesture's events.
 */
export declare const SHIELD_Z = 2147483646;
/** A window's F6 region name (W98, the core's `KEYBOARD_REGION_ATTR`): `window-<id>`. */
export declare function windowRegion(id: string): string;
//#endregion