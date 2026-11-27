import { FilterFieldDef, SearchConfig, SortOption } from "./types.js";
import { DataGridAdapter } from "./adapter.js";
//#region src/in-memory-adapter.d.ts
/** Options of `createInMemoryAdapter`: the rows, filter, search and sort config, and simulated latency and children. */
export interface InMemoryAdapterOptions<TRow> {
  /** Initial rows. */
  initial: TRow[];
  /** Stable id accessor; default `(r as any).id`. */
  getRowId?: (row: TRow) => string;
  /** Optional filter field definitions (passes through to UI + buildWhere). */
  filterFields?: readonly FilterFieldDef[];
  /** Search config — surfaces the search input. The in-memory adapter
   *  also accepts `searchKeys` for the actual matching; this just toggles
   *  visibility + lets `buildWhere` produce a where partial. */
  search?: SearchConfig<unknown>;
  /** Optional sort options (passes through to UI). */
  sortOptions?: readonly SortOption[];
  /** Per-row keys searched when `search` is non-empty. Default: stringify every field. */
  searchKeys?: (keyof TRow)[];
  /**
   * Simulated network latency (ms). 0 = sync.
   * @default 0
   */
  latencyMs?: number;
  /** Optional child loader for tree-expansion. Returning `[]` marks a leaf. */
  getChildren?: (row: TRow) => TRow[] | Promise<TRow[]>;
  /** Synchronous predicate — when `false`, the row is known to be a leaf
   *  and the expand chevron is hidden up-front (no fetch needed). */
  hasChildren?: (row: TRow) => boolean;
}
/**
 * In-memory adapter — public shape. The base `DataGridAdapter` plus a
 * `push` / `remove` hatch so demos + tests can drive realtime upserts
 * without standing up a fake WebSocket. Real adapters connect to their
 * own push source inside `subscribe()`.
 */
export interface InMemoryAdapter<TRow> extends DataGridAdapter<TRow> {
  /**
   * Imperatively dispatch an upsert through the realtime channel. Any
   * provider currently subscribed via `subscribe()` receives the row
   * on its `onUpsert` handler; the underlying `rows` array is also
   * updated so the next `load()` reflects the change.
   *
   * Insert vs update: keyed by `getRowId(row)`. Existing id → replace
   * in place. New id → append.
   */
  push(row: TRow): void;
  /**
   * Imperatively dispatch a remove through the realtime channel. Any
   * subscribed provider receives the id on its `onRemove` handler.
   */
  remove(rowId: string): void;
}
/**
 * Reference adapter — applies search / filters / sort / pagination over a
 * plain array. Use as a stand-in for prototyping or as a pattern reference
 * when wiring a real backend.
 */
export declare function createInMemoryAdapter<TRow>(options: InMemoryAdapterOptions<TRow>): InMemoryAdapter<TRow>;
//#endregion