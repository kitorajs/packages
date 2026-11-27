import { Place } from "./geocoder.js";
//#region src/core/autocomplete.d.ts
/** Where the current query's results stand. */
export type AutocompleteStatus = "idle" | "loading" | "ready" | "error";
/** Everything the address autocomplete shows: the typed query, the listbox, the highlight and the chosen place. */
export interface AutocompleteState {
  /** The text in the field. */
  readonly query: string;
  /** Is the listbox showing? */
  readonly open: boolean;
  /** Where the current query's results stand. */
  readonly status: AutocompleteStatus;
  /** Places the geocoder returned for the current query. */
  readonly results: readonly Place[];
  /** Highlighted option index, `-1` for none. */
  readonly active: number;
  /** Message of the last failed lookup, `null` when there is none. */
  readonly error: string | null;
  /** Increments per query; a response carrying an older id is stale and dropped. */
  readonly request: number;
  /** The last place the user chose (the field's value). */
  readonly selected: Place | null;
}
/** What can happen to the autocomplete: typing, a response or failure, keyboard and pointer moves, a choice, open, close, clear. */
export type AutocompleteEvent = {
  readonly type: "input";
  readonly query: string;
} | {
  readonly type: "results";
  readonly request: number;
  readonly results: readonly Place[];
} | {
  readonly type: "error";
  readonly request: number;
  readonly message: string;
} | {
  readonly type: "move";
  readonly delta: 1 | -1;
} | {
  readonly type: "edge";
  readonly to: "first" | "last";
} | {
  readonly type: "hover";
  readonly index: number;
} | {
  readonly type: "select";
  readonly place: Place;
} | {
  readonly type: "open";
} | {
  readonly type: "close";
} | {
  readonly type: "clear";
};
/** Shortest query that is sent to the geocoder; one letter matches half the planet. */
export declare const MIN_QUERY_LENGTH = 2;
/** The starting state, showing `selected` (if any) as the field's value with the list closed. */
export declare function initialAutocomplete(selected?: Place | null): AutocompleteState;
/** Should this query reach the geocoder? */
export declare function isSearchable(query: string): boolean;
/** Applies one event to the autocomplete state; drops responses to superseded queries. Pure. */
export declare function autocompleteReducer(state: AutocompleteState, event: AutocompleteEvent): AutocompleteState;
/** The highlighted place, if any (what Enter picks). */
export declare function activePlace(state: AutocompleteState): Place | null;
//#endregion