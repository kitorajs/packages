import { SidebarState } from "./state.js";
//#region src/core/persist.d.ts
/** The current snapshot version. Bump it with a migration whenever the shape changes. */
export declare const SIDEBAR_SNAPSHOT_VERSION = 3;
/** The persisted shape at the current version. */
export interface SidebarSnapshot {
  readonly v: typeof SIDEBAR_SNAPSHOT_VERSION;
  readonly collapsed: boolean;
  readonly width: number;
  readonly expanded: readonly string[];
  readonly collapsedSections: readonly string[];
  readonly showAll: readonly string[];
  readonly hiddenSections: readonly string[];
  readonly panel: string | null;
  readonly recents: readonly string[];
}
/** Something that stores strings by key: localStorage, a cookie, a server. Synchronous so the first render has the state (S123). */
export interface SidebarStorage {
  load(key: string): string | null;
  save(key: string, value: string): void;
}
/** A plain JSON object (what a migration reads and returns). */
export type SnapshotRecord = {
  readonly [key: string]: unknown;
};
/**
 * Migration from version `from` to `from + 1`. History:
 * - v1 (first draft): `{ v: 1, open: boolean, width: number, expanded: string[] }` — `open` was the inverse of `collapsed`.
 * - v2: `collapsed` replaced `open`; `sections` held the collapsed section ids.
 * - v3: `sections` renamed `collapsedSections`; `showAll`, `hiddenSections`, `panel` and `recents` added.
 */
export declare const SIDEBAR_MIGRATIONS: readonly {
  readonly from: number;
  readonly migrate: (old: SnapshotRecord) => SnapshotRecord;
}[];
/** The snapshot of `state`. */
export declare function toSnapshot(state: SidebarState): SidebarSnapshot;
/** The outcome of reading a snapshot: the state, and why defaults were used when they were. */
export interface ParsedSnapshot {
  readonly state: SidebarState;
  /** `ok`, `migrated` (from an older version), `empty` (nothing stored), `newer` (unknown future version), `corrupt`. */
  readonly status: "ok" | "migrated" | "empty" | "newer" | "corrupt";
}
/**
 * `raw` (a stored string, or an already-parsed value) as a state on top of
 * `base`; see the file header for the version rules.
 */
export declare function parseSnapshot(raw: unknown, base?: SidebarState): ParsedSnapshot;
/** Reads `key` from `storage` (a throwing storage counts as empty: private mode, blocked cookies). */
export declare function loadSidebar(storage: SidebarStorage, key: string, base?: SidebarState): ParsedSnapshot;
/** Writes `state` to `storage` under `key`; a throwing storage (quota, private mode) is ignored. */
export declare function saveSidebar(storage: SidebarStorage, key: string, state: SidebarState): void;
//#endregion