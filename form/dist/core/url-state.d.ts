import { Plugin } from "./plugin.js";
//#region src/core/url-state.d.ts
/** Default debounce of both plugins (ms). */
export declare const LIVE_DEBOUNCE_MS = 250;
/** Options of the `live` plugin: what to call with the payload and how long changes must settle. */
export interface LiveOptions {
  onChange: (payload: unknown) => void;
  debounceMs?: number;
}
/** Emit the payload after changes settle — the "no submit button" mode of a filter or search form. */
export declare function live(opts: LiveOptions): Plugin;
/**
 * Where the query string lives. The app supplies one for its router (a
 * TanStack Router adapter belongs in app code, like the wizard's step
 * adapter); {@link createHistorySearchAdapter} uses the History API directly.
 */
export interface SearchParamsAdapter {
  read(): URLSearchParams;
  /** Replace the query string (history.replaceState semantics: no new history entry per keystroke). */
  write(params: URLSearchParams): void;
  /** Notify on outside changes (back/forward); returns an unsubscribe. */
  subscribe?(onChange: () => void): () => void;
}
/** The current page's query string via `history.replaceState` + `popstate`. Safe on the server (empty, no writes). */
export declare function createHistorySearchAdapter(): SearchParamsAdapter;
/** Options of the `urlState` plugin: the search-params adapter, the keys to mirror and the debounce. */
export interface UrlStateOptions {
  adapter: SearchParamsAdapter;
  /** Top-level keys to mirror (default: every key of the default values). Other params in the URL are kept untouched. */
  keys?: readonly string[];
  debounceMs?: number;
}
type Values = Readonly<Record<string, unknown>>;
/** Decode one key from the params, typed by its default; `undefined` when absent or malformed. */
export declare function decodeParam(params: URLSearchParams, key: string, fallback: unknown): unknown;
/** Write the mirrored keys into a copy of `base` (other params kept): defaults omitted, arrays repeated. */
export declare function encodeParams(base: URLSearchParams, values: Values, defaults: Values, keys: readonly string[]): URLSearchParams;
/** Mirror filter values to the query string and back. */
export declare function urlState(opts: UrlStateOptions): Plugin;
//#endregion
export {};