//#region src/core/undo.d.ts
/** What {@link openUndoWindow} runs and when: the commit, the undo and how long the window stays open. */
export interface UndoWindowOptions {
  /**
   * Ms until the window commits on its own. `Infinity` (or omitted) leaves the
   * closing to the caller's `flush`, which is how `toast.undoable` ties the
   * window to its toast: the toast's timer pauses on hover, so the commit does too.
   */
  readonly delay?: number;
  /** Runs when the window closes without an undo (or on `flush`). */
  readonly commit: () => void;
  /** Runs when the user undoes inside the window. */
  readonly undo: () => void;
  readonly setTimeout?: (fn: () => void, ms: number) => number;
  readonly clearTimeout?: (handle: number) => void;
}
/** Where an undo window stands: still open, committed, or undone. */
export declare const UNDO_OUTCOMES: readonly ["pending", "committed", "undone"];
/** One of {@link UNDO_OUTCOMES}. */
export type UndoOutcome = (typeof UNDO_OUTCOMES)[number];
/** An open undo window from {@link openUndoWindow}. */
export interface UndoWindow {
  /** Reverts the change if the window is still open; true when it did. */
  readonly undo: () => boolean;
  /** Commits now (the toast was closed, the page is unloading); true when it did. */
  readonly flush: () => boolean;
  readonly outcome: () => UndoOutcome;
}
/** Opens an undo window: exactly one of `commit` (after `delay` or on `flush`) or `undo` runs, once. */
export declare function openUndoWindow({ delay, commit, undo, setTimeout: set, clearTimeout: clear }: UndoWindowOptions): UndoWindow;
//#endregion