import * as React from "react";
//#region src/table.d.ts
declare const TABLE_SIZE_CLASS: {
  readonly default: "";
  readonly sm: "[&_[data-slot=table-head]]:h-8 [&_[data-slot=table-cell]]:px-2 [&_[data-slot=table-cell]]:py-1";
};
type TableProps = React.ComponentProps<"table"> & {
  /** Row density. @default "default" */
  size?: keyof typeof TABLE_SIZE_CLASS;
  /** Keep the header visible while the rows scroll (the container must scroll vertically). @default false */
  stickyHeader?: boolean;
  /** Classes for the scrolling wrapper around the table. */
  containerClassName?: string;
};
/** A styled HTML `<table>` in a sideways-scrolling wrapper, with an optional compact `size` and a sticky header. */
declare function Table({ className, size, stickyHeader, containerClassName, ...props }: TableProps): import("react/jsx-runtime").JSX.Element;
/** The table's `<thead>`, its rows ruled underneath. */
declare function TableHeader({ className, ...props }: React.ComponentProps<"thead">): import("react/jsx-runtime").JSX.Element;
/** The table's `<tbody>`; its last row has no rule. */
declare function TableBody({ className, ...props }: React.ComponentProps<"tbody">): import("react/jsx-runtime").JSX.Element;
/** The table's `<tfoot>`, ruled above on a muted fill in medium weight (totals). */
declare function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">): import("react/jsx-runtime").JSX.Element;
/** A `<tr>`, ruled underneath, filled on hover and while `data-state="selected"`, striped where a design language sets a stripe. */
declare function TableRow({ className, ...props }: React.ComponentProps<"tr">): import("react/jsx-runtime").JSX.Element;
/** A column's sort state, as `aria-sort` spells it. */
type TableSortDirection = "ascending" | "descending" | "none";
/** A header cell (`<th>`); a `TableSortButton` inside sets its `aria-sort`. */
declare function TableHead({ className, children, ...props }: React.ComponentProps<"th">): import("react/jsx-runtime").JSX.Element;
type TableSortButtonProps = Omit<React.ComponentProps<"button">, "onChange"> & {
  /** The column's sort state when the parent owns it (a datagrid, a URL). */
  direction?: TableSortDirection;
  /** The starting state when the button owns it. @default "none" */
  defaultDirection?: TableSortDirection;
  /** Called with the next state on press (none → ascending → descending → none). */
  onDirectionChange?: (direction: TableSortDirection) => void;
};
/**
 * The header of a sortable column: a button with the column name and an arrow (up ascending, down descending, a
 * muted up-down pair when unsorted). It writes `aria-sort` on its header cell, the WAI-ARIA sortable-table pattern,
 * so the state is announced with the column and not repeated in the button's name. Sorting the rows stays yours (or
 * the datagrid's); this is the control and its state.
 */
declare function TableSortButton({ className, children, direction: directionProp, defaultDirection, onDirectionChange, onClick, ...props }: TableSortButtonProps): import("react/jsx-runtime").JSX.Element;
/** A body cell (`<td>`), padded and on one line. */
declare function TableCell({ className, ...props }: React.ComponentProps<"td">): import("react/jsx-runtime").JSX.Element;
/** The table's `<caption>`, under the table in muted text; it names the table. */
declare function TableCaption({ className, ...props }: React.ComponentProps<"caption">): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, type TableProps, TableRow, TableSortButton, type TableSortButtonProps, type TableSortDirection };