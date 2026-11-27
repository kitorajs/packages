import { StorageOption } from "./storage.js";
//#region src/react/seen.d.ts
/** The window event a write fires; `detail` is the key. */
export declare const SEEN_CHANGE_EVENT = "kitora:tour-seen";
/** A persisted set of seen ids and the ways to change it, from `useSeenSet`. */
export interface SeenSet {
  readonly seen: readonly string[];
  /** False until storage has been read; a host can hold back a beacon until then so it never flashes. */
  readonly ready: boolean;
  isSeen(id: string): boolean;
  markSeen(id: string): void;
  markAllSeen(ids: readonly string[]): void;
  reset(): void;
}
/** The controlled half of a seen set: a host-owned list and its change callback. */
export interface SeenSetControl {
  /** The seen ids, owned by the host. Leave out to let the hook persist them to `storage`. */
  readonly seen?: readonly string[];
  /** Fires on every change, controlled or not. */
  readonly onSeenChange?: (seen: readonly string[]) => void;
}
/** A persisted set of seen ids under `key`, read after mount and kept in step across hooks on the same key; host-owned when `control.seen` is set. */
export declare function useSeenSet(key: string, storageOption?: StorageOption, control?: SeenSetControl): SeenSet;
//#endregion