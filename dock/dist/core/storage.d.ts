import { DockLayout } from "./types.js";
import { RestoreOptions, RestoreResult } from "./persist.js";
//#region src/core/storage.d.ts
/** A value or a promise of it: storage adapters may answer synchronously or asynchronously. */
export type MaybePromise<T> = T | PromiseLike<T>;
/** One saved-layout slot (tabster's adapter shape). Reads may return any JSON; `restore` validates it. */
export interface DockStorageAdapter {
  /** The saved layout JSON, or null when nothing is saved. */
  load(): MaybePromise<unknown>;
  save(json: DockLayout): MaybePromise<void>;
  clear?(): MaybePromise<void>;
}
/** Named layouts (DK75). Names are the host's (e.g. "Debug", "Review"). */
export interface DockLayoutStore {
  /** Saved names, in the store's order. */
  list(): MaybePromise<readonly string[]>;
  load(name: string): MaybePromise<unknown>;
  save(name: string, json: DockLayout): MaybePromise<void>;
  remove(name: string): MaybePromise<void>;
}
/** An in-memory named store: tests, demos, or a session-only app. Values are copied through JSON so a later edit never leaks in. */
export declare function memoryLayoutStore(seed?: {
  readonly [name: string]: DockLayout;
}): DockLayoutStore;
/** One name of a store as a single slot (what `<Dock storage>` takes). */
export declare function layoutSlot(store: DockLayoutStore, name: string): DockStorageAdapter;
/** An in-memory slot. */
export declare function memoryStorage(): DockStorageAdapter;
/** Named layouts over a store, with restore's checks on the way in. */
export interface LayoutLibrary {
  names(): Promise<readonly string[]>;
  /** Saves `layout` under `name`, replacing any layout of that name. */
  saveAs(name: string, layout: DockLayout): Promise<void>;
  /** Loads `name` through `restore` (migrators, placeholders); a missing name or a store failure is `rejected` with the fallback. */
  open(name: string, options?: RestoreOptions): Promise<RestoreResult>;
  remove(name: string): Promise<void>;
}
/** Wraps a named store as a `LayoutLibrary`: saves serialize, opens go through `restore`. */
export declare function createLayoutLibrary(store: DockLayoutStore): LayoutLibrary;
//#endregion