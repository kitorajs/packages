import { TabSyncOptions } from "../core/tab-sync.js";
import { FormStore } from "../core/store.js";
import "../core/index.js";
//#region src/react/tab-sync.d.ts
/** Options of {@link useTabSync}: the core tab-sync options (leadership is reported by the hook) plus an on/off switch. */
export interface UseTabSyncOptions extends Omit<TabSyncOptions, "onLeaderChange"> {
  /**
   * Whether sync is on; turn it off e.g. until the record has loaded.
   * @default true
   */
  enabled?: boolean;
}
/** What the hook reports; `leader` re-renders when this tab gains or loses leadership. */
export interface TabSyncState {
  /** False before the effect ran, while disabled, and where BroadcastChannel does not exist. */
  connected: boolean;
  /** Whether this tab is the leader (the one that autosaves and answers new tabs). */
  leader: boolean;
}
/**
 * Sync this form with its other open tabs (same `name`). Edits flow both ways
 * as origin "external" (no echo), field-level last-writer-wins, a new tab
 * catches up from the leader, sensitive fields stay local. SSR-safe: nothing
 * connects until the effect runs in the browser.
 */
export declare function useTabSync<T extends object, TOut, TResult>(form: FormStore<T, TOut, TResult>, opts: UseTabSyncOptions): TabSyncState;
//#endregion