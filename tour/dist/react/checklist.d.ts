import { ChecklistAction, ChecklistItem, ChecklistProgress, ChecklistState } from "../core/checklist.js";
import "../core/index.js";
import { StorageOption } from "./storage.js";
//#region src/react/checklist.d.ts
/** Options for `useChecklist`: the tasks, a storage key and controlled or uncontrolled state. */
export interface UseChecklistOptions {
  /** Storage key; also what tells two checklists on one page apart. */
  readonly id: string;
  readonly items: readonly ChecklistItem[];
  readonly state?: ChecklistState;
  readonly defaultState?: ChecklistState;
  readonly onStateChange?: (state: ChecklistState) => void;
  /** Fires once when the last required task is ticked. */
  readonly onComplete?: () => void;
  readonly storage?: StorageOption;
}
/** What `useChecklist` returns: the tasks, state and progress, and the actions that change them. */
export interface ChecklistController {
  readonly items: readonly ChecklistItem[];
  readonly state: ChecklistState;
  readonly progress: ChecklistProgress;
  isDone(id: string): boolean;
  dispatch(action: ChecklistAction): void;
  complete(id: string): void;
  toggle(id: string): void;
  setCollapsed(collapsed: boolean): void;
  dismiss(): void;
  restore(): void;
  reset(): void;
}
/** The onboarding checklist with persisted, controlled-or-uncontrolled state; calls `onComplete` once when the last required task is ticked. */
export declare function useChecklist({ id, items, state: controlled, defaultState, onStateChange, onComplete, storage: storageOption }: UseChecklistOptions): ChecklistController;
//#endregion