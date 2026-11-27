import { Task } from "./ui/task-list.js";
import { TaskListGroup } from "./ui/task-list-board.js";
import { TaskListFeatures } from "./types.js";
import { AdapterCapabilities, TaskListAdapter } from "./adapter.js";
import * as React from "react";
//#region src/provider.d.ts
interface MutatorMap {
  createTask?: (groupId: string, title: string, position?: 'top' | 'bottom') => Promise<void>;
  updateTask?: (taskId: string, patch: Partial<Task>) => Promise<void>;
  deleteTask?: (taskId: string) => Promise<void>;
  duplicateTask?: (taskId: string) => Promise<void>;
  moveTask?: (taskId: string, targetGroupId: string, beforeTaskId: string | null) => Promise<void>;
  bulkUpdate?: (taskIds: string[], patch: Partial<Task>) => Promise<void>;
  bulkMove?: (taskIds: string[], targetGroupId: string) => Promise<void>;
  bulkDelete?: (taskIds: string[]) => Promise<void>;
  addSubtask?: (parentId: string, title: string) => Promise<void>;
  createGroup?: (title: string) => Promise<void>;
  renameGroup?: (groupId: string, title: string) => Promise<void>;
  duplicateGroup?: (groupId: string) => Promise<void>;
  deleteGroup?: (groupId: string) => Promise<void>;
  reorderGroups?: (orderedIds: string[]) => Promise<void>;
  /** Fetch the next page of tasks for one group + merge into local state. */
  loadMoreTasks?: (groupId: string, opts?: {
    first?: number;
  }) => Promise<void>;
  /**
   * Fetch a specific page (by cursor) for one group and **replace** the
   * group's tasks (vs `loadMoreTasks` which appends). Drives prev/next
   * page navigation without losing the rest of the board.
   */
  setGroupPage?: (groupId: string, args: {
    first: number;
    after?: string | null;
  }) => Promise<void>;
}
/** What {@link useTaskList} returns: the loaded groups, the loading flag, effective features, adapter capabilities, mutators and `refresh`. */
export interface TaskListContextValue {
  groups: TaskListGroup[];
  loading: boolean;
  features: TaskListFeatures;
  capabilities: AdapterCapabilities;
  mutators: MutatorMap;
  refresh: () => Promise<void>;
}
export interface TaskListProviderProps {
  /** The backend the provider loads groups from and sends mutations to. */
  adapter: TaskListAdapter;
  /** Override or hard-disable individual features. Anything you leave
   *  `undefined` defaults to enabled when the adapter implements the
   *  underlying mutation.
   *  @default {} */
  features?: TaskListFeatures;
  /** The connected task-list components that read this provider. */
  children: React.ReactNode;
}
/** Headless root of the task list: loads groups from the adapter and shares them, the feature flags and optimistic mutators with the connected components below. */
export declare function TaskListProvider({ adapter, features: featuresOverride, children }: TaskListProviderProps): import("react/jsx-runtime").JSX.Element;
/** The nearest {@link TaskListProvider}'s groups, features, capabilities and mutators; throws outside one. */
export declare function useTaskList(): TaskListContextValue;
//#endregion
export {};