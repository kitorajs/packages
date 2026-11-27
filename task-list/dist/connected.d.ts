import { Task, TaskStatus } from "./ui/task-list.js";
import { TaskListBoardProps, TaskListGroup } from "./ui/task-list-board.js";
import "./types.js";
//#region src/connected.d.ts
export interface ConnectedTaskListBoardProps extends Omit<TaskListBoardProps, 'groups' | 'onGroupsChange'> {
  /** Map a moved task to a new status when dropped into a list — typically
   *  for kanban-by-status flows. Default: no-op. */
  inferStatusFromList?: (targetListId: string, task: Task) => TaskStatus | undefined;
  /** Override which groups to render. Defaults to `useTaskList().groups`.
   *  Pass `useTaskListUI().filteredGroups` to render a filtered view. */
  groups?: TaskListGroup[];
}
/**
 * Drop-in `<TaskListBoard>` that wires every prop from the headless
 * provider. Each handler is only attached when:
 *   1. the adapter implements the underlying mutation, AND
 *   2. the user hasn't disabled the feature via `features` on the provider.
 */
export declare function ConnectedTaskListBoard(props: ConnectedTaskListBoardProps): import("react/jsx-runtime").JSX.Element;
//#endregion