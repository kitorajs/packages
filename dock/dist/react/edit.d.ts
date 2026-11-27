import { DockApi } from "./panels.js";
//#region src/react/edit.d.ts
/** Edit-mode controls from `useDockEditSession`: begin, save or discard a session of layout changes. */
export interface DockEditSession {
  /** Whether an edit session is open (the layout is unlocked). */
  readonly editing: boolean;
  /** Snapshots the layout and unlocks it. */
  begin(): void;
  /** Keeps the changes and locks the layout again. */
  save(): void;
  /** Returns to the snapshot (locked). */
  discard(): void;
}
/** Edit-mode controls for a dock's API (`null` until the dock's ref is set). */
export declare function useDockEditSession(api: DockApi | null): DockEditSession;
//#endregion