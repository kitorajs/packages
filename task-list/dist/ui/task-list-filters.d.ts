//#region src/ui/task-list-filters.d.ts
/**
 * One choice of a status / priority filter. `value` is what the filter state
 * holds (`'all'` means no filter); `hint` is the right-aligned muted note.
 * Kept as task-list's own shape so callers never depend on the picker's item type.
 */
export interface TaskListFilterOption {
  value: string;
  label: string;
  hint?: string;
}
/** A combobox that sets the task list's status filter; place it inside a `TaskListUIProvider`. */
export declare function TaskListStatusFilter({ options, triggerWidth, 'aria-label': ariaLabel }: {
  /**
   * The statuses to offer; `all` clears the filter.
   * @default [{ value: 'all', label: 'Any status' }, { value: 'todo', label: 'Todo' }, { value: 'doing', label: 'In progress' }, { value: 'review', label: 'In review' }, { value: 'blocked', label: 'Blocked' }, { value: 'done', label: 'Done' }]
   */
  options?: TaskListFilterOption[];
  /**
   * Tailwind width class of the trigger.
   * @default "w-36"
   */
  triggerWidth?: string;
  /**
   * Names the filter; announced before the selected option.
   * @default "Status"
   */
  'aria-label'?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A combobox that sets the task list's priority filter; place it inside a `TaskListUIProvider`. */
export declare function TaskListPriorityFilter({ options, triggerWidth, 'aria-label': ariaLabel }: {
  /**
   * The priorities to offer; `all` clears the filter.
   * @default [{ value: 'all', label: 'Any priority' }, { value: 'p0', label: 'P0', hint: 'urgent' }, { value: 'p1', label: 'P1', hint: 'high' }, { value: 'p2', label: 'P2', hint: 'medium' }, { value: 'p3', label: 'P3', hint: 'low' }]
   */
  options?: TaskListFilterOption[];
  /**
   * Tailwind width class of the trigger.
   * @default "w-36"
   */
  triggerWidth?: string;
  /**
   * Names the filter; announced before the selected option.
   * @default "Priority"
   */
  'aria-label'?: string;
}): import("react/jsx-runtime").JSX.Element;
/**
 * Owner / project chips. Only renders facets present in the data, derived
 * from the provider so it auto-prunes when no tasks match.
 */
export declare function TaskListFilterChips(): import("react/jsx-runtime").JSX.Element;
/** A "Clear all" button that resets search and filters; renders only while some filter is set. */
export declare function TaskListClearFilters({ className }: {
  /**
   * Class on the button; replaces the default styling.
   * @default "text-[12px] text-muted-foreground transition-colors hover:text-foreground"
   */
  className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
//#endregion