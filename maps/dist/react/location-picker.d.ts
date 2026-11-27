import { Bounds, LngLat } from "../core/geo.js";
import { Geocoder, Place } from "../core/geocoder.js";
import { ReverseStatus } from "./geocoding.js";
//#region src/react/location-picker.d.ts
/** The picker's value: the point, and the place it came from (a search hit) when there is one. */
export interface PickedLocation {
  readonly point: LngLat;
  /** Set when the point came from a search result; cleared by a drag or a click. */
  readonly place: Place | null;
}
/** Options for {@link useLocationPicker}: the geocoder, the value (controlled or not) and its change callback. */
export interface UseLocationPickerOptions {
  /** Names dropped pins through its optional `reverse`; the search field uses the same adapter. */
  readonly geocoder: Geocoder;
  /** Controlled value. Pair with `onChange`; `undefined` leaves the picker uncontrolled. */
  readonly value?: PickedLocation | null;
  /** Initial value when uncontrolled. */
  readonly defaultValue?: PickedLocation | null;
  /** Every change: a search pick, a map click, a drag, a clear. */
  readonly onChange?: (next: PickedLocation | null) => void;
  /** Pause before a dropped pin is looked up, in ms (a drag reports many points). */
  readonly reverseDebounceMs?: number;
}
/** What {@link useLocationPicker} returns: the value, where the map should fit, the reverse lookup and the actions. */
export interface LocationPickerController {
  /** The picked location, `null` when nothing is picked. */
  readonly value: PickedLocation | null;
  /** Box the map should fit: the picked place's extent, or its point. Changes only on a search pick (a click must not move the camera). */
  readonly fit: Bounds | null;
  /** Reverse lookup of a pin dropped by click or drag (idle while the value came from a search). */
  readonly reverse: {
    readonly place: Place | null;
    readonly status: ReverseStatus;
  };
  /** Pick a search result: sets the value and fits the map to it. */
  pick(place: Place): void;
  /** Drop the pin at a point (a map click or a drag end). A no-op on the same point. */
  drop(point: LngLat): void;
  /** Clear the value. */
  clear(): void;
}
/** A zero-size box at a point; fitting to it flies to the point. */
export declare const pointBounds: (p: LngLat) => Bounds;
/** Where the map should look for a picked location: the place's extent when it has one, else the point. */
export declare function pickedBounds(picked: PickedLocation): Bounds;
/** Headless location picker: keeps the picked point, fits the map on a search pick and names dropped pins by reverse lookup. */
export declare function useLocationPicker({ geocoder, value, defaultValue, onChange, reverseDebounceMs }: UseLocationPickerOptions): LocationPickerController;
//#endregion