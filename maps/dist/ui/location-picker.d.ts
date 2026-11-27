import { LngLat } from "../core/geo.js";
import { ColorScheme, MapStyles } from "../core/styles.js";
import { Geocoder, Place } from "../core/geocoder.js";
import { MapCamera } from "../react/map-root.js";
import { ReverseStatus } from "../react/geocoding.js";
import { LocationPickerController, PickedLocation, UseLocationPickerOptions } from "../react/location-picker.js";
import "../react/index.js";
import { MapViewProps, PinTone } from "./map-view.js";
import { AddressAutocompleteProps } from "./address-autocomplete.js";
import { ReactNode } from "react";
//#region src/ui/location-picker.d.ts
/** Zoom a picked point shows at when its place has no extent. */
export declare const PICKED_ZOOM = 15;
/** Default map height of the preset, in px. */
export declare const DEFAULT_PICKER_HEIGHT = 280;
interface PickerContextValue extends LocationPickerController {
  readonly geocoder: Geocoder;
  readonly label: string;
}
/** The enclosing `LocationPicker.Root`: value, fit box, reverse lookup and the `pick` / `drop` / `clear` commands. */
export declare function useLocationPickerContext(): PickerContextValue;
/** The footer's line for a value: the searched place, else the reverse lookup's answer. */
export declare function describePickedLocation(value: PickedLocation | null, reverse: {
  readonly place: Place | null;
  readonly status: ReverseStatus;
}): string | null;
export interface LocationPickerRootProps extends UseLocationPickerOptions {
  /**
   * Names the field and the map ("Meeting point").
   * @default "Location"
   */
  readonly label?: string;
  /** Class names on the column wrapper. */
  readonly className?: string;
  /** The picker's parts: `Search`, `Map`, `Summary`. */
  readonly children: ReactNode;
}
/** Owns the picker state and lays the parts out in a column. Carries `data-state="picked" | "empty"`. */
declare function PickerRoot({ label, className, children, ...options }: LocationPickerRootProps): import("react/jsx-runtime").JSX.Element;
export type LocationPickerSearchProps = Omit<AddressAutocompleteProps, "geocoder" | "value" | "defaultValue" | "onSelect" | "near">;
/** The address field: a pick fills the value and fits the map. Shows the picked place; a dropped pin empties it. */
declare function PickerSearch({ label, ...props }: LocationPickerSearchProps): import("react/jsx-runtime").JSX.Element;
export interface LocationPickerMapProps extends Omit<MapViewProps, "fit" | "onMapClick" | "camera"> {
  /** Map height in px; omit to size it with `className`. */
  readonly height?: number;
  /**
   * Whether a click on the bare map drops the pin.
   * @default true
   */
  readonly clickToPlace?: boolean;
  /** Camera when nothing is picked. */
  readonly defaultCamera?: MapCamera;
  /** Basemap styles, one per colour scheme. */
  readonly styles?: MapStyles;
  /** `"auto"` follows the page's `dark` class; or force one. */
  readonly scheme?: ColorScheme | "auto";
}
/** The map: follows search picks, and a click drops the pin. Children are its overlay (`Pin`, `Hint`, your own). */
declare function PickerMap({ height, clickToPlace, className, label, style, fitMaxZoom, children, ...view }: LocationPickerMapProps): import("react/jsx-runtime").JSX.Element;
export interface LocationPickerPinProps {
  /**
   * Colour of the default pin.
   * @default "danger"
   */
  readonly tone?: PinTone;
  /**
   * Whether the pin can be dragged to a new point.
   * @default true
   */
  readonly draggable?: boolean;
  /**
   * Accessible name for the default pin, given its point.
   * @default `defaultPinLabel`
   */
  readonly label?: (point: LngLat) => string;
  /** Your own marker content in place of the default pin. */
  readonly render?: (point: LngLat) => ReactNode;
  /** Class names on the marker wrapper. */
  readonly className?: string;
}
/** The picked point as a draggable marker. Renders nothing while nothing is picked. */
declare function PickerPin({ tone, draggable, label, render, className }: LocationPickerPinProps): import("react/jsx-runtime").JSX.Element | null;
/** A note over the map while nothing is picked. */
declare function PickerHint({ className, children }: {
  readonly className?: string;
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
/** Per-piece classes of the summary bar. */
export interface LocationPickerSummaryClassNames {
  readonly root?: string;
  readonly name?: string;
  readonly coords?: string;
  readonly clear?: string;
}
export interface LocationPickerSummaryProps {
  /**
   * Coordinates formatter (degrees-minutes-seconds, a grid reference, what3words…).
   * @default `formatLngLat`
   */
  readonly formatPoint?: (point: LngLat) => string;
  /**
   * Name line formatter.
   * @default `describePickedLocation`
   */
  readonly describe?: typeof describePickedLocation;
  /**
   * Shown while nothing is picked.
   * @default "No location picked"
   */
  readonly emptyText?: ReactNode;
  /**
   * Whether to show the clear button.
   * @default true
   */
  readonly clearable?: boolean;
  /** Class names on the bar. */
  readonly className?: string;
  /** Class names per piece (root, name, coords, clear button). */
  readonly classNames?: LocationPickerSummaryClassNames;
}
/** A polite live bar: the spot's name, its coordinates and a clear button. */
declare function PickerSummary({ formatPoint, describe, emptyText, clearable, className, classNames }: LocationPickerSummaryProps): import("react/jsx-runtime").JSX.Element;
/** Per-part classes of the preset. */
export interface LocationPickerClassNames {
  readonly root?: string;
  readonly search?: string;
  readonly map?: string;
  readonly summary?: string;
}
export interface LocationPickerProps extends UseLocationPickerOptions {
  /**
   * Map height in px.
   * @default 280
   */
  readonly height?: number;
  /** Names the field and the map ("Meeting point"); "Location" when unset. */
  readonly label?: string;
  /** Basemap styles, one per colour scheme. */
  readonly styles?: MapStyles;
  /** `"auto"` follows the page's `dark` class; or force one. */
  readonly scheme?: ColorScheme | "auto";
  /** Camera when nothing is picked. */
  readonly defaultCamera?: MapCamera;
  /** Whether a click on the bare map drops the pin; true when unset. */
  readonly clickToPlace?: boolean;
  /** Coordinates formatter for the summary; {@link formatLngLat} when unset. */
  readonly formatPoint?: (point: LngLat) => string;
  /** Search field placeholder (say what your geocoder understands). */
  readonly placeholder?: string;
  /** Class names on the root element. */
  readonly className?: string;
  /** Class names per part (root, search, map, summary). */
  readonly classNames?: LocationPickerClassNames;
}
/** The ready-made picker: `Root` + `Search` + `Map` (with `Pin` and `Hint`) + `Summary`. */
declare function LocationPickerPreset({ height, label, styles, scheme, defaultCamera, clickToPlace, formatPoint, placeholder, className, classNames, ...options }: LocationPickerProps): import("react/jsx-runtime").JSX.Element;
/** The preset, with its parts attached: `<LocationPicker.Root>`, `.Search`, `.Map`, `.Pin`, `.Hint`, `.Summary`. */
export declare const LocationPicker: typeof LocationPickerPreset & {
  Root: typeof PickerRoot;
  Search: typeof PickerSearch;
  Map: typeof PickerMap;
  Pin: typeof PickerPin;
  Hint: typeof PickerHint;
  Summary: typeof PickerSummary;
};
//#endregion
export {};