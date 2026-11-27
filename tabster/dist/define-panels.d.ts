import { TabsterPanelEntry, TabsterPanelSpec } from "./types.js";
//#region src/define-panels.d.ts
/**
 * Extract the literal key union from a panel registry. Use to
 * parameterize `TabsterPanelSpec`.
 *
 *   const PANELS = defineTabsterPanels({ editor, terminal })
 *   type Key = TabsterPanelKey<typeof PANELS>   // 'editor' | 'terminal'
 */
export type TabsterPanelKey<P> = Extract<keyof P, string>;
/**
 * Per-spec input shape — same as `TabsterPanelSpec` but with the
 * `component` field narrowed to the registry's key union.
 */
export type TabsterPanelSpecInput<P, Params = unknown> = TabsterPanelSpec<Params, TabsterPanelKey<P>>;
/** Output of `defineTabsterPanels`. The registry plus a `spec` helper. */
export interface TabsterPanelRegistry<T extends Record<string, TabsterPanelEntry>> {
  /** The panel map you handed in — same identity, exact key types preserved. */
  readonly panels: T;
  /**
   * Spec factory bound to this registry. `component` autocompletes
   * across the registry's keys; typos fail at compile time.
   */
  spec<Params = unknown>(spec: TabsterPanelSpecInput<T, Params>): TabsterPanelSpec<Params, TabsterPanelKey<T>>;
  /**
   * Build many specs at once — same semantics as `spec` but returns
   * the array typed as `TabsterPanelSpec<Params, Key>[]`.
   */
  specs<Params = unknown>(specs: ReadonlyArray<TabsterPanelSpecInput<T, Params>>): TabsterPanelSpec<Params, TabsterPanelKey<T>>[];
}
/**
 * Identity wrapper that preserves the registry's exact key types and
 * pairs them with a `spec` factory for typesafe spec construction.
 * The returned `panels` field is what you pass to `<Tabster panels>`.
 */
export declare function defineTabsterPanels<const T extends Record<string, TabsterPanelEntry>>(panels: T): TabsterPanelRegistry<T>;
//#endregion