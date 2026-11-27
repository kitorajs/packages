import { A11yPolicy, Direction, DropPosition, SortStrategy } from "../core/vocabulary.js";
import { CollisionDetector } from "../core/collision.js";
import { MoveOp } from "../core/moves.js";
import { DndProviderProps } from "../react/kit.js";
import "../react/index.js";
import "../index.js";
import { ReactNode } from "react";
//#region src/ui/sortable-list.d.ts
/** How the drop slot shows: siblings make room (`gap`, the kit's default) or a line on the hovered item (`line`). */
export declare const SORTABLE_INDICATORS: readonly ["gap", "line"];
/** How the drop slot shows: one of `SORTABLE_INDICATORS`. */
export type SortableIndicator = (typeof SORTABLE_INDICATORS)[number];
/** List orientations; `horizontal` is a tab strip or a toolbar. */
export declare const SORTABLE_ORIENTATIONS: readonly ["vertical", "horizontal"];
/** A list orientation: one of `SORTABLE_ORIENTATIONS`. */
export type SortableOrientation = (typeof SORTABLE_ORIENTATIONS)[number];
/** Collision for the presets: pointer-within, with a slack that bridges the gap between items (see `pointerNear`). */
export declare const GAP_COLLISION: CollisionDetector;
/** Default grid cell width, px (`cellWidth`). */
export declare const DEFAULT_CELL_WIDTH = 96;
/** What `renderItem` gets besides the item. */
export interface SortableItemState {
  /** The item's position in the list. */
  readonly index: number;
  /** The item is the drag source (its placeholder, with the default clone preview). */
  readonly isDragging: boolean;
  /** Where a drop would land on this item; null when it is not hit. */
  readonly position: DropPosition | null;
  /** Whether the item cannot be dragged (`isDisabled`). */
  readonly disabled: boolean;
}
/** Props both presets share. */
interface SortableBaseProps<T> {
  /** Container id (the MoveOp's `container`); default a generated one. Unique per page. */
  readonly id?: string;
  /** Controlled: the app owns the order and applies `onItemsChange`. */
  readonly items?: readonly T[];
  /** Uncontrolled: the starting order. */
  readonly defaultItems?: readonly T[];
  /** The item's stable id. */
  readonly getId: (item: T) => string;
  /** Every drop's new list and the MoveOp that made it. */
  readonly onItemsChange?: (items: readonly T[], op: MoveOp) => void;
  /** Renders one item, with its index, drag state and drop position. */
  readonly renderItem: (item: T, state: SortableItemState) => ReactNode;
  /** Accessible name of the list. */
  readonly label: string;
  /** Drag only from a grip button (D16); default false = the whole item. */
  readonly handle?: boolean;
  /** Items that cannot be dragged (D29); drops can still land around them. */
  readonly isDisabled?: (item: T) => boolean;
  /** Default `gap`. */
  readonly indicator?: SortableIndicator;
  /** `swap` exchanges the dragged item and the one it is dropped on (D36); default `shift`. */
  readonly strategy?: SortStrategy;
  /** Extra classes for the list. */
  readonly className?: string;
  /** Extra classes for every item. */
  readonly itemClassName?: string;
  /**
   * The keyboard / screen-reader model (D108–D110): `grab-arrow`
   * (default: Space, arrows, Space), `clipboard` (Space or Ctrl X, Tab between
   * targets, Space or Ctrl V) or `menu` (a "Move…" menu on every item).
   */
  readonly keyboard?: A11yPolicy;
  /** The spoken name of an item, for announcements and its Move menu; default its id. */
  readonly itemLabel?: (item: T) => string;
  /** The escape hatch: any `DndProvider` option the props above do not name. `onMove` belongs to the preset. */
  readonly providerProps?: Partial<Omit<DndProviderProps<unknown>, "children" | "onMove">>;
}
/** `SortableList` props. */
export interface SortableListProps<T> extends SortableBaseProps<T> {
  /**
   * `vertical` stacks items (D33); `horizontal` lays them in a row (D34).
   * @default "vertical"
   */
  readonly orientation?: SortableOrientation;
  /** Writing direction of a horizontal list (D48); default inherited, read from `dir` on the list. */
  readonly dir?: Direction;
}
/** `SortableGrid` props. */
export interface SortableGridProps<T> extends SortableBaseProps<T> {
  /**
   * Minimum cell width in px; cells fill each row (`auto-fill`).
   * @default 96
   */
  readonly cellWidth?: number;
}
/** A styled sortable list, vertical or horizontal; see the file header. */
export declare function SortableList<T>({ orientation, dir, ...base }: SortableListProps<T>): ReactNode;
/** A styled sortable wrapping grid (D35), shift or swap (D36); see the file header. */
export declare function SortableGrid<T>({ cellWidth, ...base }: SortableGridProps<T>): ReactNode;
//#endregion
export {};