import { RestoreOutcome } from "./vocabulary.js";
import { DockLayout, PanelId } from "./types.js";
//#region src/core/persist.d.ts
/** Lifts saved JSON from schema `from` to `to`. Chains run one step at a time. */
export interface DockMigrator {
  readonly from: number;
  readonly to: number;
  migrate(json: unknown): unknown;
}
/** Options for `restore`: the fallback layout, the registered component keys and the migrators. */
export interface RestoreOptions {
  /** What a `rejected` restore returns; default an empty layout. Pass the live layout so a bad load changes nothing. */
  readonly fallback?: DockLayout;
  /** Component keys the host registers; panels naming any other key restore as placeholders. Omit to skip the check. */
  readonly components?: readonly string[];
  /** Migrators that lift saved JSON from an older schema version. */
  readonly migrators?: readonly DockMigrator[];
}
/** What `restore` returns: the outcome, the layout to use, and why. */
export interface RestoreResult {
  /** How the load went: `ok`, `ok-with-placeholders`, `migrated` or `rejected`. */
  readonly outcome: RestoreOutcome;
  /** The restored layout, or the fallback when rejected. */
  readonly layout: DockLayout;
  /** Why a restore was rejected, or which panels became placeholders. */
  readonly messages: readonly string[];
  /** Panel ids whose component is not registered (rendered as `UnknownPanel`). */
  readonly placeholders: readonly PanelId[];
}
/** The layout as JSON-safe data with the current schema version. */
export declare function serialize(layout: DockLayout): DockLayout;
/**
 * Restores a layout from saved JSON (a string or a parsed value). Never throws
 * (DK74): unusable input returns `rejected` with `options.fallback`.
 */
export declare function restore(json: unknown, options?: RestoreOptions): RestoreResult;
//#endregion