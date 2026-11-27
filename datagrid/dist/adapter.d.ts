import { DataGridQuery, DataGridResult, FilterFieldDef, SearchConfig, SortOption } from "./types.js";
//#region src/adapter.d.ts
/** A value, or a promise of it. */
export type MaybePromise<T> = T | Promise<T>;
/**
 * Headless data layer. The grid is fully driven by an adapter — swap any
 * backend (REST / GraphQL / Linear / Prisma / in-memory) by implementing
 * this interface. Mutators are optional; when omitted, the matching
 * affordances hide automatically.
 *
 * The `TWhere` generic mirrors the backend's filter input shape — fields'
 * `toWhere` callbacks merge into a single `TWhere` that `load()` receives.
 */
export interface DataGridAdapter<TRow, TWhere = unknown> {
  /** Fetch one page of rows for the given query. Required. */
  load(args: DataGridQuery<TWhere>): MaybePromise<DataGridResult<TRow>>;
  /** Stable id derivation — used as React key + selection key. Default: `String(row.id)`. */
  getRowId?(row: TRow): string;
  /** Filter field definitions surfaced to the filter UI + buildWhere engine. */
  filterFields?: readonly FilterFieldDef<TWhere>[];
  /** Search config — translates a free-text query into a `Partial<TWhere>`. */
  search?: SearchConfig<TWhere>;
  /** Sort options surfaced to the sort dropdown. */
  sortOptions?: readonly SortOption[];
  /**
   * Declares which pagination input shapes the adapter accepts on its
   * `load(query)` call. Drives the `paginationMode` validation at
   * `<DataGridProvider>` mount time — if the user picks `"numbered"`
   * but the adapter only speaks cursor (`pagination: { cursor: true }`),
   * the provider raises a named error so the mismatch fails loudly
   * instead of producing empty pages.
   *
   * Defaults when omitted: `{ cursor: true, offset: false }` — every
   * pre-existing adapter keeps working without changes.
   *
   * Cursor inputs: `query.first / after / last / before`.
   * Offset inputs: `query.offset / limit`.
   *
   * Adapters MAY support both. The provider sends one shape per call
   * (whichever the active mode needs), never both at once.
   */
  pagination?: {
    cursor?: boolean;
    offset?: boolean;
  };
  updateRow?(rowId: string, patch: Partial<TRow>): MaybePromise<void>;
  deleteRow?(rowId: string): MaybePromise<void>;
  duplicateRow?(rowId: string): MaybePromise<TRow | void>;
  bulkUpdate?(rowIds: string[], patch: Partial<TRow>): MaybePromise<void>;
  bulkDelete?(rowIds: string[]): MaybePromise<void>;
  /** Move a row before `beforeRowId` (null = append to end). */
  moveRow?(rowId: string, beforeRowId: string | null): MaybePromise<void>;
  /** Move multiple rows together before `beforeRowId`, preserving their order. */
  bulkMoveRows?(rowIds: string[], beforeRowId: string | null): MaybePromise<void>;
  /**
   * Subscribe to server-pushed row events. The provider calls this once
   * on mount with two handlers: `onUpsert(row)` (new row OR mutation to
   * an existing row, keyed by `getRowId`) and `onRemove(rowId)`. The
   * return value must be an unsubscribe function — the provider calls
   * it on unmount + on adapter swap.
   *
   * Implementations:
   *   - WebSocket / SSE: open the connection here, return a closer.
   *   - Polling: setInterval that fetches deltas + invokes the handlers,
   *     return a clearInterval cleanup.
   *   - Test / demo: register handlers in an in-memory registry and let
   *     external code trigger them (the reference in-memory adapter
   *     exposes a `push(row)` / `remove(rowId)` method for this).
   *
   * Capability-detected: `inspectCapabilities(adapter).subscribe`. The
   * `<DataGridLiveTail>` primitive doesn't *require* subscribe — it
   * also fires on rows-length deltas from `loadMore` etc. — but a real
   * push channel is the canonical signal.
   */
  subscribe?(handlers: {
    onUpsert?: (row: TRow) => void;
    onRemove?: (rowId: string) => void;
  }): () => void;
  /**
   * Lazy-load children for a parent row. Returning `[]` (not undefined)
   * marks the node as a leaf so the chevron stops asking. The provider
   * caches the result by rowId until invalidated via `refresh()`.
   */
  loadChildren?(rowId: string): MaybePromise<TRow[]>;
  /**
   * Synchronous predicate that says whether a row *could* have children
   * before any fetch. When supplied, the expand chevron only renders for
   * rows where this returns `true`. Without it, every row shows the
   * chevron until the first expansion proves it's a leaf. Pair with
   * `loadChildren` for the network step.
   */
  hasChildren?(row: TRow): boolean;
}
/** Which optional features an adapter supports, read from the methods and config it provides. */
export interface AdapterCapabilities {
  updateRow: boolean;
  deleteRow: boolean;
  duplicateRow: boolean;
  bulkUpdate: boolean;
  bulkDelete: boolean;
  moveRow: boolean;
  bulkMoveRows: boolean;
  loadChildren: boolean;
  filtering: boolean;
  sorting: boolean;
  search: boolean;
  /** Adapter accepts `first / after / last / before` on `load()`. */
  cursorPagination: boolean;
  /** Adapter accepts `offset / limit` on `load()`. Required for `paginationMode="numbered"`. */
  offsetPagination: boolean;
  /** Adapter implements `subscribe()` — server-pushed upserts / removes. */
  subscribe: boolean;
}
/** Reads an adapter's capabilities from the methods and config it provides; pagination is cursor-only unless the adapter declares otherwise. */
export declare function inspectCapabilities<TRow, TWhere>(adapter: DataGridAdapter<TRow, TWhere>): AdapterCapabilities;
//#endregion