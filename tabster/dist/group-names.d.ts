//#region src/group-names.d.ts
/**
 * Tabster — group naming store.
 *
 * Dock groups don't carry user-facing names by default. This store
 * maps group ids → human names and broadcasts changes so the dock chip,
 * outliner row, and arrange tile stay in sync.
 *
 * Each `<TabsterOutliner>` / `<Tabster>` pair should share one store.
 * Caller creates it once and threads it through every consumer.
 */
export interface TabsterGroupNamesStore {
  /** Read the current display name for a group id. */
  getName(id: string): string | undefined;
  /** Write a name. Broadcasts to all subscribers if the value changed. */
  setName(id: string, name: string): void;
  /** Remove the entry (e.g. when the group is deleted). */
  removeName(id: string): void;
  /** Subscribe to any change. Returns an unsubscribe fn. */
  subscribe(listener: () => void): () => void;
  /**
   * Sync the store with the live set of group ids:
   *   - assigns a default name to unseen ids via `defaultName(n)`
   *   - removes entries whose id is no longer live
   * Idempotent — safe to call on every dock layout change.
   */
  reconcile(liveIds: Iterable<string>): void;
}
/** Options for {@link createGroupNamesStore}: the default-name pattern and seed names. */
export interface CreateGroupNamesStoreOptions {
  /**
   * Generates a default user-facing name when `reconcile` sees a new
   * group id. Receives a 1-based counter that increments per
   * ever-seen group (so names stay stable even after groups are
   * deleted and new ones created).
   *
   * Default: `(n) => \`Group ${n}\``. Override for app-specific
   * vocabulary — `(n) => \`Editor ${n}\``, etc.
   */
  defaultName?: (n: number) => string;
  /**
   * Seed values to load on construction — `{ groupId: name }`. Use
   * when restoring from a server snapshot or sharing names across
   * routes. The `reconcile` step won't overwrite seeded ids.
   */
  initial?: Record<string, string>;
}
/** Creates a store of user-facing group names (group id to name) that broadcasts changes, so the chip, outliner and arrange tiles stay in sync. */
export declare function createGroupNamesStore(opts?: CreateGroupNamesStoreOptions): TabsterGroupNamesStore;
//#endregion