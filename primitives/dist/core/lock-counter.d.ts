//#region src/core/lock-counter.d.ts
/** One holder's grip on the lock. */
export interface LockHold {
  /** True when this holder took the count from 0 to 1: the caller applies the lock now. */
  readonly first: boolean;
  /** Gives the hold back. True when that took the count to 0 (the caller undoes the lock); false otherwise, and false on every call after the first, which change nothing. */
  readonly release: () => boolean;
}
/** A reference count for a shared lock (the page scroll lock): the first holder applies it, the last one frees it. */
export interface LockCounter {
  /** Takes a hold on the lock. */
  acquire(): LockHold;
  /** Holders right now. */
  count(): number;
}
/** Creates a lock counter at 0 holders. */
export declare function createLockCounter(): LockCounter;
//#endregion