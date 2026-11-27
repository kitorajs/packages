import { DockLayout, DockMigrator } from "@kitora/dock";
//#region src/migrate-dockview.d.ts
/** True when `json` is a layout dockview saved (a `grid` with a `root`, and a `panels` map). */
export declare function isDockviewLayout(json: unknown): boolean;
/**
 * Converts a dockview `SerializedDockview` into a dock layout (schema 1).
 * Throws on input that is not dockview JSON; the dock's `restore` turns a
 * throw inside a migrator into a `rejected` result, so a broken save never
 * replaces the live layout.
 */
export declare function migrateDockviewLayout(json: unknown): DockLayout;
/**
 * The dock migrator for dockview saves: schema 0 (no `version`) → 1. JSON at
 * schema 0 that is not dockview's passes through unchanged for the dock's
 * restore to validate.
 */
export declare const DOCKVIEW_MIGRATOR: DockMigrator;
//#endregion