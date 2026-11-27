import { BaseFieldProps } from "./fields.js";
import { ComboOption } from "./fields-extra.js";
import { ReactNode } from "react";
//#region src/fields/async-select.d.ts
/**
 * N11 — what happens to a saved value that a SETTLED, unsearched option list no
 * longer carries (an id from another account after the account changed):
 * `"keep"` leaves it (the default, the behaviour before this option), `"clear"`
 * empties it, `{ set }` writes a sentinel such as `"0"`. Judged only after a
 * successful load with no search text, never while loading or after an error,
 * and written as a user edit, so the field turns dirty.
 */
export type AsyncOnStale = "keep" | "clear" | {
  readonly set: string;
};
export interface AsyncSelectFieldProps extends BaseFieldProps {
  /** Load options for the current dependency values + search query. */
  loadOptions: (ctx: {
    parent: unknown;
    query: string;
    signal: AbortSignal;
  }) => Promise<ComboOption[]>;
  /**
   * Paths this select depends on — changing any reloads options + clears the stale selection.
   * @default []
   */
  dependsOn?: string[];
  /**
   * Wait in ms after the last keystroke before searching.
   * @default 250
   */
  debounceMs?: number;
  /**
   * A saved value missing from the loaded options (see `AsyncOnStale`). Ignored with `freeText`.
   * @default "keep"
   */
  onStale?: AsyncOnStale;
  /**
   * N11 — "pick or paste": the typed text IS the value, unless it exactly matches
   * an option's label, which stores that option's value (the input then shows the
   * label). Without it, typed text only searches and never becomes the value.
   * @default false
   */
  freeText?: boolean;
  /**
   * N11 — an action under the list ("Generate a key"): `run` resolves the new
   * option, which is selected, and the list is fetched again (cache dropped). A
   * rejection shows its message under the field and keeps the value.
   */
  action?: AsyncSelectAction;
}
/** The action row of an `AsyncSelectField` (see `AsyncSelectFieldProps.action`). */
export interface AsyncSelectAction {
  label: ReactNode;
  run: () => Promise<ComboOption>;
}
/** A single-value combobox whose options come from a server search, reloaded when the fields it depends on change. */
export declare function AsyncSelectField({ name, loadOptions, dependsOn, debounceMs, onStale, freeText, action, ...rest }: AsyncSelectFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion