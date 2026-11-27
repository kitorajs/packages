import { Bounds, LngLat } from "../core/geo.js";
import { ColorScheme, MapStyles } from "../core/styles.js";
import { MapEngine, MapEngineLoader, MapEngineOptions, MapInstance } from "../dom/index.js";
import { CSSProperties, ReactNode } from "react";
//#region src/react/map-root.d.ts
/** Where the map is in its life: fetching the engine, drawing, or unable to draw. */
export type MapStatus = "loading" | "ready" | "unsupported" | "error";
/** Camera position. */
export interface MapCamera {
  /** The point at the centre of the view. */
  readonly center: LngLat;
  /** Zoom level: 0 shows the whole world, about 15 is street level. */
  readonly zoom: number;
}
/** What `onViewChange` reports after every pan or zoom settles. */
export interface MapViewState extends MapCamera {
  /** The visible box. */
  readonly bounds: Bounds;
}
/** What {@link useMapContext} returns: the live map and engine, the load status and the resolved colour scheme. */
export interface MapContextValue {
  /** The live map, `null` until the engine has loaded. Parts no-op while it is null. */
  readonly map: MapInstance | null;
  readonly engine: MapEngine | null;
  readonly status: MapStatus;
  readonly scheme: ColorScheme;
}
/** The enclosing map. Outside a `MapRoot` it reports `loading` with no map, so parts render nothing. */
export declare function useMapContext(): MapContextValue;
/** Whole world, a little north of the equator so the inhabited bands fill the frame. */
export declare const WORLD_CAMERA: MapCamera;
/** Padding in px around a fitted box, so edge pins are not cut by the frame. */
export declare const DEFAULT_FIT_PADDING = 48;
/** Zoom a fit to one point (or a tiny box) stops at: street level, not the engine's max. */
export declare const DEFAULT_FIT_MAX_ZOOM = 15;
/** Camera animation length for programmatic moves, in ms. */
export declare const CAMERA_DURATION_MS = 600;
/** Per-part class names for `MapRoot`. */
export interface MapRootClassNames {
  readonly root?: string;
  readonly canvas?: string;
}
export interface MapRootProps {
  /**
   * Initial camera (uncontrolled). Ignored when `fit` is set.
   * @default `WORLD_CAMERA`
   */
  readonly defaultCamera?: MapCamera;
  /** Controlled camera: when it changes, the map eases there. Pair with `onViewChange`. */
  readonly camera?: MapCamera;
  /** After each pan/zoom settles: the camera and the visible box. */
  readonly onViewChange?: (view: MapViewState) => void;
  /** Fit the camera to this box whenever it changes (a search result, a set of pins). */
  readonly fit?: Bounds | null;
  /**
   * Padding in px around a fitted box, so edge pins are not cut by the frame.
   * @default 48
   */
  readonly fitPadding?: number;
  /**
   * Zoom a fit to one point (or a tiny box) stops at.
   * @default 15
   */
  readonly fitMaxZoom?: number;
  /**
   * Basemap styles, one per colour scheme. The default is {@link OPENFREEMAP_STYLES} (keyless).
   * @default { light: "https://tiles.openfreemap.org/styles/positron", dark: "https://tiles.openfreemap.org/styles/dark", }
   */
  readonly styles?: MapStyles;
  /**
   * `"auto"` follows the page's `dark` class; or force one.
   * @default "auto"
   */
  readonly scheme?: ColorScheme | "auto";
  /**
   * The engine seam: loads the map engine.
   * @default `loadMapLibre`
   */
  readonly loader?: MapEngineLoader;
  /** Escape hatch: any engine option the props above do not cover (`maxZoom`, `bearing`, `interactive`…). */
  readonly engineOptions?: Partial<Omit<MapEngineOptions, "container" | "style" | "center" | "zoom">>;
  /**
   * Accessible name of the map region.
   * @default "Map"
   */
  readonly label?: string;
  /** A click on the map itself (not on a marker). */
  readonly onMapClick?: (point: LngLat) => void;
  /** The map finished loading its first style: imperative access for anything the parts do not cover. */
  readonly onReady?: (map: MapInstance) => void;
  /**
   * What to show while loading and when the map cannot draw. The default shows nothing while loading and a short notice otherwise.
   * @default `defaultFallback`
   */
  readonly fallback?: (status: Exclude<MapStatus, "ready">) => ReactNode;
  /** Class names on the root element. */
  readonly className?: string;
  /** Class names per part (root, canvas). */
  readonly classNames?: MapRootClassNames;
  /** Inline style on the root, merged over its `position: relative; overflow: hidden`. */
  readonly style?: CSSProperties;
  /** The map's parts: markers, popups, routes, controls. */
  readonly children?: ReactNode;
}
/** A map. Children are its parts (markers, popups, routes, controls); they render once the engine is up. */
export declare function MapRoot({ defaultCamera, camera, onViewChange, fit, fitPadding, fitMaxZoom, styles, scheme, loader, engineOptions, label, onMapClick, onReady, fallback, className, classNames, style, children }: MapRootProps): import("react/jsx-runtime").JSX.Element;
/** Fit `map` to `box`; a single point flies to it at `maxZoom` instead (a zero-size box has no zoom). */
export declare function fitTo(map: MapInstance, box: Bounds, padding: number, maxZoom: number, duration: number): void;
//#endregion