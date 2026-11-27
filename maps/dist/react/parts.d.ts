import { Bounds, LngLat } from "../core/geo.js";
import { Cluster, ClusterOptions, Clusterable } from "../core/cluster.js";
import { MarkerAnchor } from "../dom/index.js";
import { MapViewState } from "./map-root.js";
import { CSSProperties, ReactNode } from "react";
import { PopoverInitialFocus, Positioner } from "@kitora/overlay";
//#region src/react/parts.d.ts
/** The settled camera and visible box, updated after every pan or zoom. `null` before the map is up. */
export declare function useMapView(): MapViewState | null;
/** Camera commands for controls and app code. Each is a no-op until the map is up. */
export interface MapActions {
  zoomIn(): void;
  zoomOut(): void;
  flyTo(point: LngLat, zoom?: number): void;
  fitBounds(box: Bounds, options?: {
    readonly padding?: number;
    readonly maxZoom?: number;
  }): void;
  resetNorth(): void;
}
/** Camera commands (zoom, fly, fit, reset north) for the enclosing map; use it in custom controls and app code. */
export declare function useMapActions(): MapActions;
export interface MapMarkerProps {
  /** The point the marker is pinned to. */
  readonly lngLat: LngLat;
  /**
   * Which point of the content sits on `lngLat`; `"bottom"` puts a pin's tip on it.
   * @default "bottom"
   */
  readonly anchor?: MarkerAnchor;
  /** Pixel offset `[x, y]` from the anchor. */
  readonly offset?: readonly [number, number];
  /**
   * Whether the user can drag the marker to a new point.
   * @default false
   */
  readonly draggable?: boolean;
  /** While dragging, every frame. */
  readonly onDrag?: (point: LngLat) => void;
  /** Drag finished: the new point, normalised. */
  readonly onDragEnd?: (point: LngLat) => void;
  /** Stacking order among markers (a selected pin above the rest). */
  readonly zIndex?: number;
  /** Class on the wrapper this part renders inside the engine marker. */
  readonly className?: string;
  /** Inline style on the wrapper this part renders inside the engine marker. */
  readonly style?: CSSProperties;
  /** Data attributes for styling state, e.g. `{ "data-selected": "" }`. */
  readonly data?: Readonly<Record<`data-${string}`, string>>;
  /** The marker's content, such as a pin button. */
  readonly children: ReactNode;
}
/** React content pinned to a point. Interactive content (a button) carries its own label and handlers. */
export declare function MapMarker({ lngLat, anchor, offset, draggable, onDrag, onDragEnd, zIndex, className, style, data, children }: MapMarkerProps): import("react").ReactPortal | null;
export interface MapPopupProps {
  /** The point the popup stands over. */
  readonly lngLat: LngLat;
  /** Called on Escape, on the close button a preset renders, and on a click on the bare map. */
  readonly onClose?: () => void;
  /**
   * Whether a click on the bare map closes the popup.
   * @default true
   */
  readonly closeOnMapClick?: boolean;
  /**
   * Gap in px between the point and the popup's bottom edge (clear the pin).
   * @default 36
   */
  readonly offset?: number;
  /** The popup's accessible name (the overlay entry's `name`). */
  readonly label: string;
  /**
   * How the popup is kept against its point. The default follows the marker every frame of a pan
   * or zoom; any overlay-kit `Positioner` can replace it.
   * @default `mapPopupPositioner`
   */
  readonly positioner?: Positioner;
  /** Classes on the overlay popup panel; they merge over the overlay kit's popover chrome. */
  readonly className?: string;
  /**
   * Where focus goes when the popup opens (the overlay kit's `PopoverInitialFocus`). With `false`
   * a map popup leaves focus where it is, so one that opens at load neither steals focus nor
   * scrolls the page. `true` moves focus into the popup (its close button first).
   * @default false
   */
  readonly initialFocus?: PopoverInitialFocus;
  /** The popup's content. */
  readonly children: ReactNode;
}
/** Default lift above the point: a 32 px pin plus a 4 px gap. */
export declare const DEFAULT_POPUP_OFFSET = 36;
/**
 * A floating panel over a point. It is an overlay-kit `AnchoredPopover` (one entry on
 * the shared overlay stack: Escape goes to the top entry only, focus returns
 * along the opener chain, it nests under any dialog it opens in), anchored to
 * a zero-size engine marker at `lngLat`. Its positioner follows the marker on
 * every frame of a pan or zoom and hides the popup while its point is outside
 * the map. Only the bare map closes it on a
 * click (a click on a marker selects that marker instead), so the overlay's own
 * outside-press dismissal is off. The anchor-only path renders no Base UI focus guards, and by
 * default the popup does not take focus.
 */
export declare function MapPopup({ lngLat, onClose, closeOnMapClick, offset, positioner, label, className, initialFocus, children }: MapPopupProps): import("react/jsx-runtime").JSX.Element;
/** What a cluster renderer gets besides the cluster: a way to zoom into it. */
export interface ClusterRenderContext {
  /** Fit the map to the cluster's members. */
  expand(): void;
}
export interface MapClustersProps<T extends Clusterable> extends ClusterOptions {
  /** The items to place on the map; each needs an id and a location. */
  readonly items: readonly T[];
  /** One item standing alone. */
  readonly renderPoint: (item: T) => ReactNode;
  /** Several items merged; default zooms in on click when used with `ctx.expand`. */
  readonly renderCluster: (cluster: Cluster<T>, ctx: ClusterRenderContext) => ReactNode;
  /** Stacking order per single item (lift the selected one). */
  readonly zIndexOf?: (item: T) => number | undefined;
}
/** Items as pins that merge into counted bubbles when they would overlap. */
export declare function MapClusters<T extends Clusterable>({ items, renderPoint, renderCluster, zIndexOf, radius, maxZoom }: MapClustersProps<T>): import("react/jsx-runtime").JSX.Element | null;
export interface MapRouteProps {
  /** Unique per map: names the engine source and layers. */
  readonly id: string;
  /** The points the line passes through, in order. */
  readonly path: readonly LngLat[];
  /**
   * Any CSS colour the engine parses (not `var(...)`: WebGL paints cannot read CSS variables).
   * @default "#2563eb"
   */
  readonly color?: string;
  /**
   * Line width in px.
   * @default 4
   */
  readonly width?: number;
  /**
   * Line opacity, from 0 to 1.
   * @default 1
   */
  readonly opacity?: number;
  /**
   * Whether to dash the line (a planned or walking leg).
   * @default false
   */
  readonly dashed?: boolean;
  /**
   * Outline colour under the line for contrast on busy basemaps; `false` for none.
   * @default "#ffffff"
   */
  readonly casing?: string | false;
}
/** Line colour of a route when `color` is not set (blue). */
export declare const DEFAULT_ROUTE_COLOR = "#2563eb";
/** Line width of a route in px when `width` is not set. */
export declare const DEFAULT_ROUTE_WIDTH = 4;
/** A polyline drawn by the engine (a GeoJSON source plus line layers), re-added after every basemap swap. */
export declare function MapRoute({ id, path, color, width, opacity, dashed, casing }: MapRouteProps): null;
//#endregion