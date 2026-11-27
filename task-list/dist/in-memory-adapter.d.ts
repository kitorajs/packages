import { TaskListGroup } from "./ui/task-list-board.js";
import "./types.js";
import { TaskListAdapter } from "./adapter.js";
//#region src/in-memory-adapter.d.ts
/** Options for {@link createInMemoryAdapter}: seed groups, simulated latency and page size. */
export interface InMemoryAdapterOptions {
  /** Initial seed groups. Cloned on construction. */
  initial: TaskListGroup[];
  /** Simulate latency (ms) — useful for testing loading + optimistic UI. */
  latencyMs?: number;
  /**
   * Per-list page size. When set, `load()` returns a partial first page
   * per group + `pageInfo` + `totalCount`, and `loadGroupTasks` becomes
   * available for fetching subsequent pages. Omit for full materialization.
   */
  pageSize?: number;
}
/** A task-list adapter that keeps every group and task in memory and implements every mutation; for demos, tests and as a template. */
export declare function createInMemoryAdapter(opts: InMemoryAdapterOptions): TaskListAdapter;
//#endregion