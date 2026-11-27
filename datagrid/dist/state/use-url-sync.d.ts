import { UrlCodecOptions } from "./url-codec.js";
//#region src/state/use-url-sync.d.ts
/** Options of `useDataGridUrlSync`: the codec options plus whether it runs and how it writes history. */
export interface UseUrlSyncOptions extends UrlCodecOptions {
  /**
   * Disable entirely (e.g. SSR-only pages).
   * @default true
   */
  enabled?: boolean;
  /** Use `replaceState` (default) so back-button doesn't get spammed,
   *  or `pushState` to land each interaction in history. */
  mode?: 'replace' | 'push';
}
/**
 * Two-way sync between `useDataGridUI()` and `window.location.search`.
 *
 *   - On mount: reads current querystring into the UI provider.
 *   - On state change: writes the live state back via `replaceState`.
 *   - On popstate (browser back / forward): re-reads.
 *
 * Drop into the page once. Pairs with `<DataGridUIProvider>` /
 * `<DataGridProvider>` — must be a child of both.
 */
export declare function useDataGridUrlSync(options?: UseUrlSyncOptions): void;
//#endregion