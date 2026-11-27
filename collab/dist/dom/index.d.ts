import { CollabTransport } from "../core/transport.js";
import { PresenceStore } from "../core/presence.js";
//#region src/dom/index.d.ts
/** Prefix of every BroadcastChannel name, so a collab room never collides with an app's own channel. */
export declare const BROADCAST_PREFIX = "kitora-collab:";
/** A {@link CollabTransport} over a BroadcastChannel named {@link BROADCAST_PREFIX} + `room`; null where BroadcastChannel does not exist (SSR, old browsers). */
export declare function broadcastTransport(room: string): CollabTransport | null;
/** Input events that count as activity. Canonical list. */
export declare const ACTIVITY_EVENTS: readonly ["pointerdown", "pointermove", "keydown", "wheel", "focusin"];
/** Report input inside `target` (default: the document) and page visibility to `presence`. Returns the unbind. */
export declare function trackActivity(presence: Pick<PresenceStore, "markActive" | "setHidden">, target?: EventTarget): () => void;
/** Say goodbye when the page is hidden for good (tab closed, navigated away) instead of lingering until the peers' timeout; come back if it is restored from the back/forward cache. Returns the unbind. */
export declare function leaveOnPageHide(presence: Pick<PresenceStore, "leave" | "rejoin">): () => void;
/** A point in an element's own (unscrolled, unscaled) coordinates. */
export interface LocalPoint {
  readonly x: number;
  readonly y: number;
}
/** Where a client pointer is inside `el`, counting `el`'s scroll; null when outside it. */
export declare function pointInElement(el: Element, clientX: number, clientY: number): LocalPoint | null;
/** True when the user asked for less motion: cursors then jump instead of gliding. */
export declare function prefersReducedMotion(): boolean;
//#endregion