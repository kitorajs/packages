import { Breakpoint, SurfaceMap } from "@kitora/overlay";
//#region src/react/surface.d.ts
/** The overlay surfaces a window can fall back to. */
export declare const MOBILE_SURFACES: readonly ["fullscreen", "bottom-sheet"];
/** An overlay surface a window can fall back to, one of `MOBILE_SURFACES`. */
export type MobileSurface = (typeof MOBILE_SURFACES)[number];
/** The normal presentation: a floating window on the desktop. */
export declare const DESKTOP_SURFACE: "desktop";
/** How a window renders right now: on the desktop, or as a mobile surface. */
export type WindowSurface = MobileSurface | typeof DESKTOP_SURFACE;
/** Where the fallback applies: below `breakpoint` (a Tailwind breakpoint, as in the overlay kit), as `surface`. */
export interface MobileFallback {
  readonly breakpoint: Breakpoint;
  readonly surface: MobileSurface;
}
/** Default: full screen below `sm` (640 px), the overlay kit's sheet breakpoint. */
export declare const DEFAULT_MOBILE_FALLBACK: MobileFallback;
/** The attribute a window carries while it renders as a mobile surface; the stylesheet keys off it. */
export declare const SURFACE_ATTR = "data-window-surface";
/** The surface map: `surface` below the breakpoint, the desktop from it up. Pure, for tests. */
export declare function surfaceMap(fallback: MobileFallback): SurfaceMap<WindowSurface>;
/** The surface windows render as now; `null` turns the fallback off (always the desktop). */
export declare function useWindowSurface(fallback: MobileFallback | null): WindowSurface;
//#endregion