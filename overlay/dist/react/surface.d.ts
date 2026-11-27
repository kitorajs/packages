import { DismissReason, OverlaySurface } from "../core/vocabulary.js";
import { OverlayEntry } from "../core/stack.js";
import "../core/index.js";
import { ComponentType, ReactNode } from "react";
//#region src/react/surface.d.ts
export interface SurfaceRenderProps {
  /** The live entry snapshot: kind (role), modal mode, busy (`aria-busy`), status (`data-state`), id (`data-overlay-id`). */
  readonly entry: OverlayEntry;
  /** How to present the entry; switch classes and props on it, it can change while the entry is open. */
  readonly surface: OverlaySurface;
  /**
   * True while the entry is active (`opening`/`open`). When it turns false the
   * close is already decided: play the exit animation, then call `onExitComplete`.
   */
  readonly open: boolean;
  /**
   * Every user/Base UI close path funnels here with its mapped reason (Base UI's
   * `onOpenChange(false, details)` → `escape` / `outside` / `close-button` / `swipe`).
   * The stack may refuse it (not top, policy off, busy, guard veto): the renderer
   * must not close itself; it follows `open`.
   */
  readonly onDismiss: (reason: DismissReason) => void;
  /** Call once the enter animation finished (`opening` → `open`). */
  readonly onEnterComplete: () => void;
  /** Call once the exit animation finished: focus returns along the opener chain and the entry leaves the stack. */
  readonly onExitComplete: () => void;
  /** Attach to the popup element: it becomes the return-focus destination for this entry's children. */
  readonly contentRef: (el: HTMLElement | null) => void;
  /** What the opener asked of the renderer beyond `surface` (`OverlaySurfaceOptions`); `{}` when nothing. */
  readonly options: OverlaySurfaceOptions;
  /** The entry's content. */
  readonly children: ReactNode;
}
/**
 * Per-entry instructions for the renderer beyond `surface`, for entries with no
 * preset component around them (an imperative open). Empty HERE on purpose:
 * the binding does not know what any renderer draws. A renderer package declares
 * the keys it reads by augmenting this interface (TypeScript `declare module`
 * on this file), so `overlays.open(def, props, { presentation, anchor })` is
 * type-checked against the renderer actually in the program, and a headless
 * app with no renderer keys gets none. The styled `ui/` layer adds
 * `presentation` (ModalRoot) and `anchor` / `anchoring` (the anchored surface).
 */
export interface OverlaySurfaceOptions {}
/** The options of an entry whose opener gave none. */
export declare const NO_SURFACE_OPTIONS: OverlaySurfaceOptions;
/** The renderer an `OverlayProvider` draws every entry with. */
export type SurfaceRenderer = ComponentType<SurfaceRenderProps>;
/** The surface an entry renders with when its opener named none. */
export declare const DEFAULT_SURFACE: OverlaySurface;
//#endregion