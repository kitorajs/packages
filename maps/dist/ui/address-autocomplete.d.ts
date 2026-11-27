import { Place } from "../core/geocoder.js";
import { AutocompleteBindings, UseAutocompleteOptions } from "../react/geocoding.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/address-autocomplete.d.ts
/** The enclosing `AddressAutocomplete.Root`'s bindings. Throws outside one: a part with no field is a wiring bug. */
export declare function useAddressAutocompleteContext(): AutocompleteBindings;
export interface AddressAutocompleteRootProps extends UseAutocompleteOptions {
  /** Class names on the wrapper element. */
  readonly className?: string;
  /** The field's parts: `Label`, `Input`, `List`. */
  readonly children: ReactNode;
}
/** Owns one `useAutocomplete` and hands it to the parts inside. Carries `data-status` and `data-open`. */
declare function AutocompleteRoot({ className, children, ...options }: AddressAutocompleteRootProps): import("react/jsx-runtime").JSX.Element;
/** A visible label wired to the input. */
declare function AutocompleteLabel({ className, children }: {
  readonly className?: string;
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Per-piece classes of the input row. */
export interface AddressAutocompleteInputClassNames {
  readonly root?: string;
  readonly input?: string;
  readonly clear?: string;
}
export interface AddressAutocompleteInputProps {
  /** Accessible name when no `Label` part names the field. */
  readonly ariaLabel?: string;
  /**
   * Hint text shown while the field is empty.
   * @default "Search a place or paste coordinates"
   */
  readonly placeholder?: string;
  /** Whether the input takes focus when it mounts. */
  readonly autoFocus?: boolean;
  /** Leading icon slot; `null` for none. Default a magnifier. */
  readonly icon?: ReactNode;
  /** Class names on the input row's wrapper. */
  readonly className?: string;
  /** Class names per piece (root, input, clear button). */
  readonly classNames?: AddressAutocompleteInputClassNames;
}
/** The combobox input with a leading icon, a spinner while the geocoder works, and a clear button. */
declare function AutocompleteInput({ ariaLabel, placeholder, autoFocus, icon, className, classNames }: AddressAutocompleteInputProps): import("react/jsx-runtime").JSX.Element;
/** The default row: an icon by kind, the label and the second line. Exported so a custom row can wrap it. */
export declare function PlaceOption({ place }: {
  /** The place the row shows. */
  readonly place: Place;
}): import("react/jsx-runtime").JSX.Element;
/** Per-piece classes of the list. */
export interface AddressAutocompleteListClassNames {
  readonly list?: string;
  readonly option?: string;
  /** The "no matches" and error rows. */
  readonly message?: string;
}
export interface AddressAutocompleteListProps {
  /**
   * Accessible name of the listbox.
   * @default "Places"
   */
  readonly label?: string;
  /** Row renderer; default {@link PlaceOption}. */
  readonly renderOption?: (place: Place, active: boolean) => ReactNode;
  /**
   * The no-match row, given the trimmed query. The default reads `No places match "<query>".`
   * @default `defaultEmpty`
   */
  readonly renderEmpty?: (query: string) => ReactNode;
  /** Class names on the list element. */
  readonly className?: string;
  /** Class names per piece (list, option, message rows). */
  readonly classNames?: AddressAutocompleteListClassNames;
}
/** The listbox of results, with the empty and error rows. Hidden while closed. */
declare function AutocompleteList({ label, renderOption, renderEmpty, className, classNames }: AddressAutocompleteListProps): import("react/jsx-runtime").JSX.Element;
/** Per-part classes of the preset. */
export interface AddressAutocompleteClassNames {
  readonly root?: string;
  readonly label?: string;
  readonly input?: string;
  readonly list?: string;
  readonly option?: string;
}
export interface AddressAutocompleteProps extends UseAutocompleteOptions {
  /** Visible label above the field; omit and pass `ariaLabel` for a bare field. */
  readonly label?: string;
  /** Accessible name of a bare field (no `label`); "Search places" when neither is set. */
  readonly ariaLabel?: string;
  /** Hint text shown while the field is empty. */
  readonly placeholder?: string;
  /** Row renderer; default shows an icon by kind, the label and the second line. */
  readonly renderOption?: (place: Place, active: boolean) => ReactNode;
  /** The no-match row, given the trimmed query. */
  readonly renderEmpty?: (query: string) => ReactNode;
  /** Class names on the root element. */
  readonly className?: string;
  /** Class names per part (root, label, input, list, option). */
  readonly classNames?: AddressAutocompleteClassNames;
  /** Whether the input takes focus when it mounts. */
  readonly autoFocus?: boolean;
}
/** An accessible address search field over any `Geocoder`: `Root` + `Label` + `Input` + `List`. */
declare function AddressAutocompletePreset({ label, ariaLabel, placeholder, renderOption, renderEmpty, className, classNames, autoFocus, ...options }: AddressAutocompleteProps): import("react/jsx-runtime").JSX.Element;
/** The preset, with its parts attached: `<AddressAutocomplete.Root>`, `.Label`, `.Input`, `.List`. */
export declare const AddressAutocomplete: typeof AddressAutocompletePreset & {
  Root: typeof AutocompleteRoot;
  Label: typeof AutocompleteLabel;
  Input: typeof AutocompleteInput;
  List: typeof AutocompleteList;
};
//#endregion
export {};