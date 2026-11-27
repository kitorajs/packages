import { DismissReason } from "../core/vocabulary.js";
import "../core/index.js";
import { SurfaceRenderProps } from "../react/surface.js";
import "../react/index.js";
import { SheetSide } from "./presentation.js";
import { ModalSurface } from "./responsive.js";
import { AUTOFOCUS_ATTRIBUTE } from "./autofocus.js";
import { SWIPE_IGNORE_ATTRIBUTE } from "@kitora/primitives/dom";
import { Drawer } from "@kitora/primitives/react";
//#region src/ui/modal-root.d.ts
type DrawerReason = Drawer.Root.ChangeEventReason;
type SwipeDirection = "up" | "down" | "left" | "right";
type PhysicalSide = "left" | "right" | "top" | "bottom";
/**
 * The drawer's close reason → ours, exhaustive over the primitives' set (a new reason
 * breaks this type). `null` = not a dismissal the stack should hear:
 * `focus-out` (focus left a non-modal drawer), `trigger-press` (the kit's
 * triggers are its own), `imperative-action` / `none` (the drawer acting on our
 * own controlled `open`).
 */
export declare const BASE_UI_REASON: { readonly [K in DrawerReason]: DismissReason | null; };
/** `start`/`end` → the physical edge for the document's direction. */
export declare function physicalSide(side: SheetSide, rtl: boolean): PhysicalSide;
/** Which way a surface swipes to dismiss; `null` = swipe off. */
export declare function swipeFor(surface: ModalSurface, side: PhysicalSide): SwipeDirection | null;
/** Clamp to [SHEET_MIN_WIDTH, a fraction of the viewport]. */
export declare function clampSheetWidth(width: number, viewport: number): number;
/** The renderer every preset draws through. Pass it to `OverlayProvider renderer` (or use `OverlayUiProvider`). */
export declare function ModalRoot({ entry, surface: requested, open, onDismiss, onEnterComplete, onExitComplete, contentRef, options, children }: SurfaceRenderProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { AUTOFOCUS_ATTRIBUTE, SWIPE_IGNORE_ATTRIBUTE };