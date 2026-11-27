import { TabsterAdapter, TabsterSnapshot } from "../types.js";
//#region src/adapters/in-memory-adapter.d.ts
/** Options for {@link createInMemoryAdapter}. */
export interface InMemoryAdapterOptions {
  /** Pre-seed the adapter with a snapshot — survives the first `load()`. */
  initial?: TabsterSnapshot | null;
}
/** A Tabster adapter that keeps the last saved snapshot in memory, with `peek()` to read it; for tests or your own persistence. */
export declare function createInMemoryAdapter(opts?: InMemoryAdapterOptions): TabsterAdapter & {
  peek: () => TabsterSnapshot | null;
};
//#endregion