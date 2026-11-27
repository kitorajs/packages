import { Geocoder, LatLng } from "../core/catalog/geo.js";
import "../core/index.js";
import { BaseFieldProps } from "./fields.js";
import { MapStyles } from "./location-model.js";
//#region src/fields/location.d.ts
export interface LocationFieldProps extends Omit<BaseFieldProps, "pattern" | "prefix" | "suffix" | "counter" | "inputMode" | "minLength" | "maxLength" | "autoComplete"> {
  /** Address search; omit to hide the search box. */
  geocoder?: Geocoder;
  /**
   * A style URL for both schemes, or one per scheme (see {@link OPENFREEMAP_STYLES}).
   * @default `OPENFREEMAP_STYLES`
   */
  mapStyle?: string | MapStyles;
  /**
   * Map centre while the field is empty.
   * @default `DEFAULT_MAP_CENTER`
   */
  defaultCenter?: LatLng;
  /**
   * Zoom when showing a pin.
   * @default 13
   */
  zoom?: number;
  /**
   * Zoom while the field is empty.
   * @default 1
   */
  emptyZoom?: number;
  /**
   * Whether to show the map. `false` keeps search + coordinates only — a compact form, or where tiles are not allowed.
   * @default true
   */
  showMap?: boolean;
}
/** A `{ lat, lng }` point picked on a lazily loaded map, by geocoder search, or by typed coordinates; always validated by the `latLng` rule. */
export declare function LocationField({ name, geocoder, mapStyle, defaultCenter, zoom, emptyZoom, showMap, ...rest }: LocationFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion