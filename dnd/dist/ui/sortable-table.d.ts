import { A11yPolicy } from "../core/vocabulary.js";
import { MoveOp } from "../core/moves.js";
import { DndProviderProps } from "../react/kit.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/sortable-table.d.ts
/** One column: its header and how a row's cell renders. */
export interface SortableTableColumn<T> {
  /** Unique within the table; the React key of its cells. */
  readonly id: string;
  readonly header: ReactNode;
  readonly cell: (row: T) => ReactNode;
  /** Classes for both the header and the body cells (width, alignment). */
  readonly className?: string;
}
/** What a row's class callback gets. */
export interface SortableRowState {
  /** The row's position in the table. */
  readonly index: number;
  /** The row is the drag source (its placeholder, with the default clone preview). */
  readonly isDragging: boolean;
}
/** `SortableTable` props. */
export interface SortableTableProps<T> {
  /** Container id (the MoveOp's `container`); default a generated one. Unique per page. */
  readonly id?: string;
  /** Controlled: the app owns the order and applies `onItemsChange`. */
  readonly items?: readonly T[];
  /** Uncontrolled: the starting order. */
  readonly defaultItems?: readonly T[];
  /** The row's stable id. */
  readonly getId: (row: T) => string;
  /** The table's columns, in display order. */
  readonly columns: readonly SortableTableColumn<T>[];
  /** Every drop's new list and the MoveOp that made it. */
  readonly onItemsChange?: (items: readonly T[], op: MoveOp) => void;
  /** The table's caption, also its accessible name. */
  readonly label: string;
  /** Rows that cannot be dragged (D29); drops still land around them. */
  readonly isDisabled?: (row: T) => boolean;
  /** The spoken name of a row, for its grip, announcements and Move menu; default its id. */
  readonly itemLabel?: (row: T) => string;
  /** The keyboard / screen-reader model; default `grab-arrow`. */
  readonly keyboard?: A11yPolicy;
  /** Extra classes for the table. */
  readonly className?: string;
  /** Classes for one row, from the row and its drag state. */
  readonly rowClassName?: (row: T, state: SortableRowState) => string | undefined;
  /** The escape hatch: any `DndProvider` option the props above do not name. `onMove` belongs to the preset. */
  readonly providerProps?: Partial<Omit<DndProviderProps<unknown>, "children" | "onMove">>;
}
/** A semantic table whose body rows reorder by drag and keyboard; see the file header. */
export declare function SortableTable<T>(props: SortableTableProps<T>): ReactNode;
//#endregion