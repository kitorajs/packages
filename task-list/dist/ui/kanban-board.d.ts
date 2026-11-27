import { Task } from "./task-list.js";
//#region src/ui/kanban-board.d.ts
/** What a kanban board's columns are: task `status` or `priority`. */
export type KanbanGroupBy = 'status' | 'priority';
export interface KanbanBoardProps {
  /** The tasks to sort into columns. */
  tasks: Task[];
  /**
   * What the columns are.
   * @default "status"
   */
  groupBy?: KanbanGroupBy;
  /** When the user drags a task to another column. `newKey` is the column id. */
  onTaskMove?: (task: Task, newKey: string) => void;
  /** Called when the user opens a card, with its task. */
  onTaskOpen?: (task: Task) => void;
  /** Inline add at the bottom of a column. */
  onAddTask?: (columnKey: string, title: string) => void;
  /** Class on the board. */
  className?: string;
}
/** A kanban board of tasks in status or priority columns, with drag (or a Move menu) between columns and inline add. */
export declare function KanbanBoard({ tasks, groupBy, onTaskMove, onTaskOpen, onAddTask, className }: KanbanBoardProps): import("react/jsx-runtime").JSX.Element;
//#endregion