import { Task } from "./task-list.js";
import "../types.js";
import * as React from "react";
//#region src/ui/task-list-preview-sheet.d.ts
export interface TaskListPreviewSheetProps {
  /** Render-prop for the footer — receives the open task. Use to drop a
   *  "open full page" link or destructive action. */
  footer?: (task: Task) => React.ReactNode;
  /** Append extra content above the default body. */
  before?: (task: Task) => React.ReactNode;
}
/**
 * Right-side (logical end) sheet on the overlay kit that opens when a task is
 * previewed. State driven by `useTaskListUI().previewId` — the connected board
 * sets it on row click; clicking another row while it is open swaps the task in place.
 */
export declare function TaskListPreviewSheet({ footer, before }: TaskListPreviewSheetProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion