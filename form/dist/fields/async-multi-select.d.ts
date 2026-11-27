import { BaseFieldProps } from "./fields.js";
//#region src/fields/async-multi-select.d.ts
/** An option as the server returns it. */
export interface RemoteOption {
  value: string;
  label: string;
  hint?: string;
}
/** One page of search results; `hasMore` shows "Load more". */
export interface RemotePage {
  options: RemoteOption[];
  hasMore?: boolean;
}
export interface AsyncMultiSelectFieldProps extends BaseFieldProps {
  /** Search: page 0 runs through the K8 resource; later pages are appended by "Load more". */
  loadOptions: (ctx: {
    query: string;
    page: number;
    parent: unknown;
    signal: AbortSignal;
  }) => Promise<RemotePage>;
  /**
   * Labels for values chosen before this render (an edit form's saved record).
   * @default []
   */
  selectedOptions?: RemoteOption[];
  /**
   * Create a missing option from the typed text; resolve with the stored option (its server id as `value`).
   * N11: resolve several (the typed text split on commas, say) to add them all; one already selected
   * is skipped, and past `max` the rest are refused with the max-items message.
   */
  onCreate?: (label: string) => Promise<RemoteOption | readonly RemoteOption[]>;
  /**
   * Paths this select depends on; changing any reloads the options.
   * @default []
   */
  dependsOn?: string[];
  /**
   * Wait in ms after the last keystroke before searching.
   * @default 250
   */
  debounceMs?: number;
  /** Most values the user may choose; adds a max-items rule and stops adding past it. */
  max?: number;
  /**
   * Saved values a settled, unsearched, complete list no longer carries (see `AsyncMultiOnStale`).
   * @default "keep"
   */
  onStale?: AsyncMultiOnStale;
}
/**
 * N11 — the multi-select twin of `AsyncSelectField`'s `onStale`: what happens to
 * saved values the option list no longer carries (ids from another account after
 * the account changed). `"keep"` leaves them (the default, the behaviour before
 * this option), `"clear"` drops only the missing ones and keeps the rest, `{ set }`
 * replaces the whole value with a sentinel list when any is missing. Judged only
 * on a successful load with no search text and no further page (`hasMore` false,
 * so absence is proven), never while loading or after an error; written as a
 * user edit, so the field turns dirty.
 */
export type AsyncMultiOnStale = "keep" | "clear" | {
  readonly set: readonly string[];
};
/** Default search debounce (ms). */
export declare const ASYNC_MULTI_DEBOUNCE_MS = 250;
/** A multi-value combobox with chips whose options come from a server search, with paging, label memory and optional create. */
export declare function AsyncMultiSelectField({ name, loadOptions, selectedOptions, onCreate, dependsOn, debounceMs, max, onStale, ...rest }: AsyncMultiSelectFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion