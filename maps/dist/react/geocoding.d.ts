import { LngLat } from "../core/geo.js";
import { Geocoder, Place } from "../core/geocoder.js";
import { AutocompleteEvent, AutocompleteState } from "../core/autocomplete.js";
import { ChangeEvent, KeyboardEvent } from "react";
//#region src/react/geocoding.d.ts
/** Wait after the last keystroke before searching, in ms: long enough to skip mid-word queries. */
export declare const DEFAULT_SEARCH_DEBOUNCE_MS = 200;
/** Options for {@link useAutocomplete}: the geocoder, the value (controlled or not) and search tuning. */
export interface UseAutocompleteOptions {
  /** The adapter that turns typed text into places. */
  readonly geocoder: Geocoder;
  /** Initial value (uncontrolled). */
  readonly defaultValue?: Place | null;
  /**
   * Controlled value: whenever this prop changes (by place id), the field shows it (`null`
   * empties the field). Typing between changes stays local, and `onSelect` / `onClear` report
   * the user's choices so the owner can feed them back. `undefined` leaves the field uncontrolled.
   */
  readonly value?: Place | null;
  /** Called when the user picks a place, with that place. */
  readonly onSelect?: (place: Place) => void;
  /** Called when the field is cleared (Escape on a closed list, or `clear()`). */
  readonly onClear?: () => void;
  /** Bias results near here (usually the map centre). */
  readonly near?: LngLat;
  /** Most results to request per query; the geocoder's own default when unset. */
  readonly limit?: number;
  /**
   * Wait after the last keystroke before searching, in ms.
   * @default 200
   */
  readonly debounceMs?: number;
}
/** What {@link useAutocomplete} returns: the state, actions, and ARIA combobox props to spread on your own markup. */
export interface AutocompleteBindings {
  readonly state: AutocompleteState;
  readonly dispatch: (event: AutocompleteEvent) => void;
  select(place: Place): void;
  clear(): void;
  /** Spread on the `<input>`. */
  readonly inputProps: {
    readonly id: string;
    readonly role: "combobox";
    readonly value: string;
    readonly autoComplete: "off";
    readonly "aria-autocomplete": "list";
    readonly "aria-expanded": boolean;
    readonly "aria-controls": string;
    readonly "aria-activedescendant": string | undefined;
    readonly "aria-busy": boolean;
    onChange(e: ChangeEvent<HTMLInputElement>): void;
    onKeyDown(e: KeyboardEvent<HTMLInputElement>): void;
    onFocus(): void;
    onBlur(): void;
  };
  /** Spread on the list element. */
  readonly listboxProps: {
    readonly id: string;
    readonly role: "listbox";
  };
  /** Spread on each option `<li>`. */
  getOptionProps(index: number): {
    readonly id: string;
    readonly role: "option";
    readonly "aria-selected": boolean;
    readonly "data-active": "" | undefined;
    onMouseDown(e: {
      preventDefault(): void;
    }): void;
    onMouseMove(): void;
    onClick(): void;
  };
}
/**
 * Headless address autocomplete: debounces the query, aborts superseded searches and returns
 * ARIA combobox prop getters, so any input and list markup becomes an accessible address field.
 */
export declare function useAutocomplete({ geocoder, defaultValue, value, onSelect, onClear, near, limit, debounceMs }: UseAutocompleteOptions): AutocompleteBindings;
/** Where a reverse lookup stands. */
export type ReverseStatus = "idle" | "loading" | "done" | "error" | "unsupported";
/**
 * The place at `point`, looked up through the adapter's `reverse` after a
 * short pause (a drag reports many points). `unsupported` when the adapter has
 * no reverse lookup; `place: null` with `done` means "nothing named here".
 */
export declare function useReverseGeocode(geocoder: Geocoder, point: LngLat | null, debounceMs?: number): {
  readonly place: Place | null;
  readonly status: ReverseStatus;
};
//#endregion