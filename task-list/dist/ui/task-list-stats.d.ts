import { Task } from "./task-list.js";
import "../types.js";
//#region src/ui/task-list-stats.d.ts
export interface TaskListStatsProps {
  /**
   * Override which tasks to compute stats from. Defaults to:
   * - `useTaskListUI().allFilteredTasks` when a UIProvider is mounted, OR
   * - every task across every list from `useTaskList()`.
   */
  tasks?: Task[];
  /** Class on the stats strip. */
  className?: string;
}
/**
 * Compact KPI strip — Total, Open, Done, Blocked. Plug-in feature; reads
 * from the providers, no data wiring needed.
 */
export declare function TaskListStats({ tasks, className }: TaskListStatsProps): import("react/jsx-runtime").JSX.Element;
//#endregion