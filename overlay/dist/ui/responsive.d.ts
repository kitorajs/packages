//#region src/ui/responsive.d.ts
/** Tailwind v4's default breakpoints, smallest first; each is a `min-width` in px. */
export declare const BREAKPOINTS: {
  readonly sm: 640;
  readonly md: 768;
  readonly lg: 1024;
  readonly xl: 1280;
};
/** A Tailwind breakpoint name: a key of `BREAKPOINTS`. */
export type Breakpoint = keyof typeof BREAKPOINTS;
/** Iteration order for resolving a map: larger breakpoints win when they match. */
export declare const BREAKPOINT_ORDER: readonly Breakpoint[];
/** The modal surfaces the one Drawer root renders (anchored/lightbox/inline belong to later phases). */
export declare const MODAL_SURFACES: readonly ["center", "sheet", "bottom-sheet", "fullscreen"];
/** A modal surface the Drawer root renders: one of `MODAL_SURFACES`. */
export type ModalSurface = (typeof MODAL_SURFACES)[number];
/** `base` applies below the first named breakpoint; each key applies from its `min-width` up. */
export type SurfaceMap<S extends string = ModalSurface> = {
  readonly base: S;
} & { readonly [B in Breakpoint]?: S; };
/** A surface for every viewport: one surface, or a breakpoint map of surfaces. */
export type SurfaceSpec<S extends string = ModalSurface> = S | SurfaceMap<S>;
/** Which breakpoints currently match, as a bit string keyed in `BREAKPOINT_ORDER` (stable snapshot for `useSyncExternalStore`). */
export type BreakpointSnapshot = string;
/** Pure: the surface a spec resolves to for a breakpoint snapshot. Exported for tests and SSR callers. */
export declare function resolveSurface<S extends string>(spec: SurfaceSpec<S>, snapshot: BreakpointSnapshot): S;
/**
 * The surface for the current viewport. `ssrSurface` overrides what the server
 * (and hydration) render; default `base`. Hosts that know the device class
 * (a UA hint) pass it to avoid a post-hydration switch.
 */
export declare function useResolvedSurface<S extends string>(spec: SurfaceSpec<S>, ssrSurface?: S): S;
/** Below this width (Tailwind `md`, 768px) an `auto` field surface is a bottom sheet. */
export declare const SHEET_MEDIA_QUERY: string;
/** A touch screen's pointer: an `auto` field surface is a bottom sheet at any width. */
export declare const COARSE_POINTER_QUERY = "(pointer: coarse)";
/** The two surfaces a field's picker opens on. */
export declare const FIELD_OVERLAY_SURFACES: readonly ["popover", "sheet"];
/** A surface a field's picker opens on: one of `FIELD_OVERLAY_SURFACES`. */
export type FieldOverlaySurface = (typeof FIELD_OVERLAY_SURFACES)[number];
/** What a host asks for: one of the surfaces, or `auto` (decided by the viewport and the pointer). */
export declare const FIELD_OVERLAY_PREFERENCES: readonly ["auto", "popover", "sheet"];
/** What a host asks a field's picker to open on: one of `FIELD_OVERLAY_PREFERENCES`. */
export type FieldOverlayPreference = (typeof FIELD_OVERLAY_PREFERENCES)[number];
/** What the device says, for {@link resolveFieldOverlaySurface}. */
export interface FieldOverlayEnvironment {
  /** The viewport is below `md` ({@link SHEET_MEDIA_QUERY}). */
  readonly narrow: boolean;
  /** The primary pointer is coarse ({@link COARSE_POINTER_QUERY}). */
  readonly coarse: boolean;
}
/** Pure: the surface a preference resolves to (`auto` is a sheet on a narrow viewport or a touch pointer). Exported for tests and SSR callers. */
export declare function resolveFieldOverlaySurface(preference: FieldOverlayPreference, env: FieldOverlayEnvironment): FieldOverlaySurface;
/**
 * `true` while the viewport matches `query`. SSR-safe by construction: the
 * server snapshot is always `false`, React hydrates with it and then re-renders
 * with the browser's answer, so a viewport-dependent surface never causes a
 * hydration mismatch. `false` in engines without `matchMedia` (jsdom, old WebViews).
 */
export declare function useMediaQuery(query: string): boolean;
/** True under a coarse (touch) primary pointer; false on the server and before hydration. */
export declare function useCoarsePointer(): boolean;
/**
 * The surface a field's picker opens on right now, for a preference (default
 * `auto`). The server and the first client render always get the popover (both
 * queries read false there), and the surface switches after hydration, so it
 * never causes a hydration mismatch; nothing is open on first render anyway.
 */
export declare function useFieldOverlaySurface(preference?: FieldOverlayPreference): FieldOverlaySurface;
//#endregion