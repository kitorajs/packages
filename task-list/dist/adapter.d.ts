import { Task } from "./ui/task-list.js";
import { TaskListGroup } from "./ui/task-list-board.js";
import "./types.js";
//#region src/adapter.d.ts
/** A value, or a Promise of it: adapter methods may answer either way. */
export type MaybePromise<T> = T | Promise<T>;
/** The backend contract for the task list: `load` is required, every mutation is optional and its absence hides the matching UI. */
export interface TaskListAdapter {
  /** Initial load of all groups + tasks. Called once on mount. */
  load(): MaybePromise<TaskListGroup[]>;
  createTask?(groupId: string, title: string, position?: 'top' | 'bottom'): MaybePromise<Task>;
  updateTask?(taskId: string, patch: Partial<Task>): MaybePromise<void>;
  deleteTask?(taskId: string): MaybePromise<void>;
  duplicateTask?(taskId: string): MaybePromise<Task>;
  /** Move a task within or across lists. `beforeTaskId === null` means
   *  append to the end of the target list. */
  moveTask?(taskId: string, targetGroupId: string, beforeTaskId: string | null): MaybePromise<void>;
  bulkUpdate?(taskIds: string[], patch: Partial<Task>): MaybePromise<void>;
  bulkMove?(taskIds: string[], targetGroupId: string): MaybePromise<void>;
  bulkDelete?(taskIds: string[]): MaybePromise<void>;
  addSubtask?(parentId: string, title: string): MaybePromise<Task>;
  createGroup?(title: string): MaybePromise<TaskListGroup>;
  renameGroup?(groupId: string, title: string): MaybePromise<void>;
  duplicateGroup?(groupId: string): MaybePromise<TaskListGroup>;
  deleteGroup?(groupId: string): MaybePromise<void>;
  reorderGroups?(orderedIds: string[]): MaybePromise<void>;
  /**
   * Per-list task pagination. When implemented, `load()` should return
   * each group with a partial `tasks` slice + `pageInfo` + `totalCount`.
   * `<TaskListBoard>` then shows a "Load more" footer per list and the
   * provider exposes `mutators.loadMoreTasks(groupId)` to fetch the next
   * page via this method.
   */
  loadGroupTasks?(groupId: string, args: {
    first: number;
    after?: string | null;
  }): MaybePromise<{
    tasks: Task[];
    pageInfo: {
      hasNextPage?: boolean;
      endCursor?: string | null;
    };
    totalCount?: number;
  }>;
}
/**
 * Capabilities — which mutations the adapter supports. Computed once when
 * an adapter is registered; used to derive sensible defaults for the
 * `features` flags on the provider.
 */
export interface AdapterCapabilities {
  createTask: boolean;
  updateTask: boolean;
  deleteTask: boolean;
  duplicateTask: boolean;
  moveTask: boolean;
  bulkUpdate: boolean;
  bulkMove: boolean;
  bulkDelete: boolean;
  addSubtask: boolean;
  createGroup: boolean;
  renameGroup: boolean;
  duplicateGroup: boolean;
  deleteGroup: boolean;
  reorderGroups: boolean;
  loadGroupTasks: boolean;
}
/** Which optional mutations an adapter implements, one boolean per method. */
export declare function inspectCapabilities(adapter: TaskListAdapter): AdapterCapabilities;
//#endregion