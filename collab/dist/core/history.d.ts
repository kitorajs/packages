import { CollabClock } from "./adapter.js";
//#region src/core/history.d.ts
/** One reversible change. */
export interface Command {
  /** Shown in the history panel ("Move Box 3"). */
  readonly label: string;
  do(): void;
  undo(): void;
  /** Commands with the same key, close in time, fold into one undo step. */
  readonly mergeKey?: string;
  /** Collapse `this` then `next` into a single command, or null to keep both. */
  merge?(next: Command): Command | null;
}
/** One undo step, as the panel shows it. */
export interface HistoryEntry {
  readonly id: number;
  readonly label: string;
  /** Epoch ms of the last command folded into the entry. */
  readonly at: number;
  /** How many commands the step holds. */
  readonly size: number;
}
/** The history as data: every entry, and how many are applied (the rest are redoable). */
export interface HistorySnapshot {
  readonly entries: readonly HistoryEntry[];
  /** Number of applied entries; entries[index - 1] is the one Undo reverts. */
  readonly index: number;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
}
/** What a history UI needs: read, subscribe, steer. */
export interface HistorySource {
  getSnapshot(): HistorySnapshot;
  subscribe(listener: () => void): () => void;
  undo(): void;
  redo(): void;
  /** Undo or redo until exactly `index` entries are applied. */
  goto(index: number): void;
}
/** Default most undo steps kept. */
export declare const HISTORY_LIMIT = 200;
/** Default window in which same-key commands fold (ms). */
export declare const MERGE_WINDOW_MS = 600;
/** Options for {@link createHistory}. */
export interface HistoryOptions {
  readonly limit?: number;
  readonly mergeWindowMs?: number;
  readonly clock?: Pick<CollabClock, "now">;
}
/** The full command history. */
export interface History extends HistorySource {
  /** Run and record. */
  execute(command: Command): void;
  /** Record a command whose effect is already applied. */
  record(command: Command): void;
  /** Open a group; until the matching `endGroup`, every command lands in one entry labelled `label`. */
  beginGroup(label: string): void;
  endGroup(): void;
  /** `beginGroup` + `fn` + `endGroup`, closed even when `fn` throws. */
  transact<T>(label: string, fn: () => T): T;
  /** Stop folding into the top entry: the next command starts a new step. */
  seal(): void;
  /**
   * Keep only the first `count` entries, running nothing; the applied count drops to at most `count`. For an
   * undo or redo whose effect could not be applied: the host truncates to the entries before the failed one.
   */
  truncate(count: number): void;
  clear(): void;
}
/** Create an empty history. */
export declare function createHistory(opts?: HistoryOptions): History;
//#endregion