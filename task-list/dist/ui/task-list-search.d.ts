//#region src/ui/task-list-search.d.ts
export interface TaskListSearchProps {
  /**
   * Placeholder text of the search box.
   * @default "Search tasks…"
   */
  placeholder?: string;
  /**
   * Shortcut hint shown in the box.
   * @default "⌘K"
   */
  shortcut?: string;
  /**
   * Class on the search box's container (its width).
   * @default "w-64"
   */
  containerClassName?: string;
}
/** The search box that filters the task list by title; place it inside a `TaskListUIProvider`. */
export declare function TaskListSearch({ placeholder, shortcut, containerClassName }: TaskListSearchProps): import("react/jsx-runtime").JSX.Element;
//#endregion