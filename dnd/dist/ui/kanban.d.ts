import { A11yPolicy, DropOperation, DropPosition } from "../core/vocabulary.js";
import { Layout, MoveOp } from "../core/moves.js";
import { DndProviderProps } from "../react/kit.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/kanban.d.ts
/** Where a card dropped outside every column goes: home (`revert`) or nowhere (`remove`). */
export declare const SPILL_POLICIES: readonly ["revert", "remove"];
/** Where a card dropped outside every column goes: one of `SPILL_POLICIES`. */
export type SpillPolicy = (typeof SPILL_POLICIES)[number];
/** Share of a card's height that counts as "on it" when `onCombine` is set (the middle band, D44). */
export declare const COMBINE_BAND = 0.5;
/** One column of the board. */
export interface KanbanColumn {
  readonly id: string;
  readonly title: string;
  /** Card types it takes (`getType`); absent = every type (D50). */
  readonly accepts?: readonly string[];
  /** Refuses every drop (D29). */
  readonly disabled?: boolean;
}
/** A read-only source column whose cards are copied, never moved (D39). */
export interface KanbanPalette<T> {
  readonly id: string;
  readonly title: string;
  readonly items: readonly T[];
}
/** What `renderCard` gets besides the card. */
export interface KanbanCardState {
  /** Id of the column the card is in. */
  readonly column: string;
  /** The card's position in its column. */
  readonly index: number;
  /** Whether the card is part of the drag. */
  readonly isDragging: boolean;
  /** Where a drop would land on this card; `inside` = a combine. */
  readonly position: DropPosition | null;
  /** True for a palette card. */
  readonly template: boolean;
  /** Part of the selection (`selectable`). */
  readonly selected: boolean;
}
/** `Kanban` props. */
export interface KanbanProps<T> {
  /** The board's columns, in display order. */
  readonly columns: readonly KanbanColumn[];
  /** Controlled: cards by column id. */
  readonly items?: Layout<T>;
  /** Uncontrolled: the starting cards by column id. */
  readonly defaultItems?: Layout<T>;
  /** The card's stable id. */
  readonly getId: (item: T) => string;
  /** Every drop's new board and the MoveOp that made it (also a spill removal). */
  readonly onItemsChange?: (items: Layout<T>, op: MoveOp) => void;
  /** Renders one card, with its column, index and drag state. */
  readonly renderCard: (item: T, state: KanbanCardState) => ReactNode;
  /** Accessible name of the board. */
  readonly label: string;
  /** The card's type for `accepts` (D50); absent = untyped cards, accepted by columns without `accepts`. */
  readonly getType?: (item: T) => string;
  /** Cards that cannot be dragged (D29). */
  readonly isDisabled?: (item: T) => boolean;
  /** A read-only column whose cards are copied onto the board, never moved. */
  readonly palette?: KanbanPalette<T>;
  /** Makes the new card of a copy (palette, Alt-drag). Without it every column allows only moves. */
  readonly duplicate?: (item: T, operation: Exclude<DropOperation, "move">) => T;
  /**
   * Where a card dropped outside every column goes: home (`revert`) or off the board (`remove`).
   * @default "revert"
   */
  readonly spill?: SpillPolicy;
  /** A card dropped onto another (D44); setting it enables the combine band. */
  readonly onCombine?: (sourceId: string, targetId: string) => void;
  /** Multi-select (D96): click / Ctrl-click / Shift-click cards of one column and drag them together; default false. */
  readonly selectable?: boolean;
  /** Every selection change, in column order. */
  readonly onSelectionChange?: (ids: readonly string[]) => void;
  /** Extra classes for the board. */
  readonly className?: string;
  /** The keyboard / screen-reader model: `grab-arrow` (default; Tab moves a held card to the next column), `clipboard` or `menu` (a "Move…" menu per card listing the other columns). */
  readonly keyboard?: A11yPolicy;
  /** The spoken name of a card, for announcements and its Move menu; default its id. */
  readonly itemLabel?: (item: T) => string;
  /** The escape hatch: any `DndProvider` option the props above do not name. */
  readonly providerProps?: Partial<Omit<DndProviderProps<unknown>, "children" | "onMove">>;
}
/** The styled board; see the file header. */
export declare function Kanban<T>(props: KanbanProps<T>): ReactNode;
//#endregion