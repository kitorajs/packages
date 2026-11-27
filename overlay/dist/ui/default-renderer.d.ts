import { SurfaceRenderer } from "../react/surface.js";
import "../react/index.js";
//#region src/ui/default-renderer.d.ts
/**
 * The default renderer: `ModalRoot` for the modal surfaces,
 * `AnchoredSurface` for `surface: "anchored"` (popovers) and the
 * specials for `inline` (push side panels) and `lightbox`. Module-level so its
 * component identity is stable (a new one per render would remount every entry).
 */
export declare const DEFAULT_RENDERER: SurfaceRenderer;
//#endregion