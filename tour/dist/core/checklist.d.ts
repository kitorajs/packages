//#region src/core/checklist.d.ts
/** One task in the onboarding checklist. */
export interface ChecklistItem {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  /** Counted as done-able but not required for completion. */
  readonly optional?: boolean;
}
export interface ChecklistState {
  /** Ids of the tasks that are done, in the order they were ticked. */
  readonly done: readonly string[];
  /** Whether the checklist widget is collapsed to its header. */
  readonly collapsed: boolean;
  /** Whether the user has dismissed the checklist. */
  readonly dismissed: boolean;
}
/** The empty checklist state: nothing done, expanded, not dismissed. */
export declare const INITIAL_CHECKLIST_STATE: ChecklistState;
/** An action for `checklistReducer`: tick, untick or toggle a task, collapse, dismiss, restore or reset the checklist. */
export type ChecklistAction = {
  readonly type: "complete";
  readonly id: string;
} | {
  readonly type: "uncomplete";
  readonly id: string;
} | {
  readonly type: "toggle";
  readonly id: string;
} | {
  readonly type: "collapse";
  readonly collapsed: boolean;
} | {
  readonly type: "dismiss";
} | {
  readonly type: "restore";
} | {
  readonly type: "reset";
};
/** Pure checklist reducer; unknown ids are accepted (the host may tick a task before the list loads). */
export declare function checklistReducer(state: ChecklistState, action: ChecklistAction): ChecklistState;
/** How far the user is through the required tasks, from `checklistProgress`. */
export interface ChecklistProgress {
  /** Required tasks done. */
  readonly done: number;
  /** Required tasks in all. */
  readonly total: number;
  /** Required tasks done as a whole percentage, 0 to 100 (100 when nothing is required). */
  readonly percent: number;
  /** Whether every required task is done. */
  readonly complete: boolean;
  /** The first task (required first, then optional) not done yet; null when everything is done. */
  readonly next: ChecklistItem | null;
}
/** Counts the required tasks done and finds the next open task. */
export declare function checklistProgress(items: readonly ChecklistItem[], state: ChecklistState): ChecklistProgress;
/** Version written into a saved checklist snapshot; `parseChecklist` rejects any other version. */
export declare const CHECKLIST_SNAPSHOT_VERSION = 1;
/** Turns checklist state into a versioned JSON string for storage. */
export declare function serializeChecklist(state: ChecklistState): string;
/** The saved state, or null when nothing valid is saved. */
export declare function parseChecklist(text: string | null): ChecklistState | null;
//#endregion