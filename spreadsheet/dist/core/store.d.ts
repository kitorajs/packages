import { CellAddr, CellRange } from "./address.js";
import { Align, CellFormat, NumberFormat, ValueFormatter } from "./values.js";
import { CellData, CellWrite, EngineOptions, SheetEngine } from "./engine.js";
import { ClipboardCodec } from "./tsv.js";
import { FillDirection } from "./fill.js";
import { SortDirection } from "./sort.js";
//#region src/core/store.d.ts
/** The selection: ranges in click order (the last one is current), the cell typing goes to, and the corner Shift moves. */
export interface Selection {
  readonly ranges: readonly CellRange[];
  readonly active: CellAddr;
  readonly focus: CellAddr;
}
/** `enter`: typing replaced the cell and arrows commit and move. `edit` (F2, double-click): arrows move the caret. */
export declare const EDIT_MODES: readonly ["enter", "edit"];
/** One of `EDIT_MODES`. */
export type EditMode = (typeof EDIT_MODES)[number];
/** Where the edit is typed: in the cell or in the formula bar. */
export declare const EDIT_ORIGINS: readonly ["cell", "bar"];
/** One of `EDIT_ORIGINS`. */
export type EditOrigin = (typeof EDIT_ORIGINS)[number];
/** The edit in progress on the active cell. */
export interface EditState {
  /** The text typed so far, not yet committed to the cell. */
  readonly draft: string;
  /** Whether arrows commit and move (`enter`) or move the caret (`edit`). */
  readonly mode: EditMode;
  /** Whether the edit is typed in the cell or in the formula bar. */
  readonly origin: EditOrigin;
}
/** Frozen panes: how many top rows and left columns stay put while the rest scrolls. */
export interface Freeze {
  /** How many top rows are frozen. */
  readonly rows: number;
  /** How many left columns are frozen. */
  readonly cols: number;
}
/** Directions a commit or a keyboard move goes. */
export declare const MOVE_DIRECTIONS: readonly ["down", "up", "right", "left"];
/** One of `MOVE_DIRECTIONS`. */
export type MoveDirection = (typeof MOVE_DIRECTIONS)[number];
/** The immutable snapshot React renders from. A new object after every change. */
export interface SpreadsheetState {
  /** How many rows the sheet has. */
  readonly rows: number;
  /** How many columns the sheet has. */
  readonly cols: number;
  /** Height of every row, px. */
  readonly rowHeight: number;
  /** Width of each column by index, px. */
  readonly colWidths: readonly number[];
  /** The frozen top rows and left columns. */
  readonly freeze: Freeze;
  /** The selected ranges, the active cell and the moving corner. */
  readonly selection: Selection;
  /** The edit in progress, or null when no cell is being edited. */
  readonly edit: EditState | null;
  /** The range last copied or cut, drawn with a dashed outline until the next edit. */
  readonly clipRange: CellRange | null;
  /** Bumps on every data change (cells, values, formats). */
  readonly version: number;
  /** Whether there is a step to undo. */
  readonly canUndo: boolean;
  /** Whether there is an undone step to redo. */
  readonly canRedo: boolean;
}
/** Defaults a sheet starts with when the host passes nothing. */
export declare const SHEET_DEFAULTS: {
  readonly rows: 1000;
  readonly cols: 26;
  readonly rowHeight: 24;
  readonly colWidth: 100;
  readonly minColWidth: 28;
  readonly maxColWidth: 800;
};
/** How many steps undo remembers; older steps fall off. */
export declare const HISTORY_LIMIT = 200;
/** What started a data change: a user action, history, or a host `load`. */
export declare const CHANGE_SOURCES: readonly ["edit", "undo", "redo", "load"];
/** One of `CHANGE_SOURCES`. */
export type ChangeSource = (typeof CHANGE_SOURCES)[number];
/** One data change: the cells written (`cell: undefined` = cleared) and what caused it. */
export interface SheetChange {
  readonly writes: readonly CellWrite[];
  readonly source: ChangeSource;
}
/** Cells by A1 address, the shape `cells` init, `toCells` and `load` share. A string is an input without a format. */
export type CellRecord = Readonly<Record<string, string | CellData>>;
/** What a new `SpreadsheetStore` starts with: size, widths, frozen panes, cells, formatter and clipboard codec, plus the engine options. */
export interface SpreadsheetInit extends EngineOptions {
  readonly rows?: number;
  readonly cols?: number;
  readonly rowHeight?: number;
  readonly defaultColWidth?: number;
  /** Widths by column index; missing columns use `defaultColWidth`. */
  readonly colWidths?: Readonly<Record<number, number>>;
  readonly freeze?: Freeze;
  /** Cells by A1 address: a plain string is the input, an object adds a format. */
  readonly cells?: CellRecord;
  /** A block of inputs written from A1 down and right (fast path for large sheets). */
  readonly grid?: readonly (readonly (string | number | null)[])[];
  /** Formats applied to whole columns of the `grid` block, by column index. */
  readonly columnFormats?: Readonly<Record<number, CellFormat>>;
  /** How values print (locale, currency, dates). Default `defaultValueFormatter`. */
  readonly formatter?: ValueFormatter;
  /** How copied cells become clipboard text and pasted text becomes cells. Default `tsvCodec`. */
  readonly clipboard?: ClipboardCodec;
}
/** What a cell shows: text plus the presentation the grid needs. */
export interface CellDisplay {
  readonly text: string;
  readonly align: Align;
  readonly bold: boolean;
  readonly italic: boolean;
  readonly error: boolean;
}
/** A boolean format flag the toolbar toggles. */
export declare const FORMAT_FLAGS: readonly ["bold", "italic"];
/** One of `FORMAT_FLAGS`. */
export type FormatFlag = (typeof FORMAT_FLAGS)[number];
/** The range a fill drag covers, or null while the pointer is still inside the source. */
export declare function fillTarget(source: CellRange, hover: CellAddr): {
  readonly range: CellRange;
  readonly direction: FillDirection;
} | null;
/**
 * A sheet's state machine: cells and values (through its `SheetEngine`), selection, the edit in progress, column
 * widths, frozen panes, clipboard and undo/redo. Every user action is a method; React reads it through
 * `subscribe` / `getState`.
 */
export declare class SpreadsheetStore {
  readonly engine: SheetEngine;
  readonly formatter: ValueFormatter;
  readonly clipboard: ClipboardCodec;
  private state;
  private readonly listeners;
  private readonly changeListeners;
  private undoStack;
  private redoStack;
  private clip;
  constructor(init?: SpreadsheetInit);
  getState: () => SpreadsheetState;
  subscribe: (listener: () => void) => (() => void);
  /**
   * Listen to data changes only (not selection or layout): the seam a host persists or
   * syncs through, and what makes the cells controllable (see `toCells` / `load`).
   */
  subscribeChanges: (listener: (change: SheetChange) => void) => (() => void);
  private emitChange;
  /** Every stored cell by A1 address (inputs and formats; values are derived). */
  toCells(): Record<string, CellData>;
  /**
   * Replace every cell with `cells` (a controlled host pushing its state in). Not an undo
   * step: history is cleared, since it described cells that are gone. Emits a `load` change.
   */
  load(cells: CellRecord): void;
  private set;
  /** The current range (the last one clicked or extended). */
  currentRange(): CellRange;
  /** What a cell shows, with the presentation flags the grid draws. */
  display(row: number, col: number): CellDisplay;
  /** The format the toolbar reflects: the active cell's, merged with what its input implied. */
  activeFormat(): CellFormat;
  /** The active cell's address, or the current range's (`"B2"`, `"A1:C4"`). */
  nameBoxText(): string;
  /** Sum, average and count of the numbers in the selection, for the status bar. Skips work above `limit` cells. */
  selectionStats(limit?: number): {
    readonly count: number;
    readonly numbers: number;
    readonly sum: number;
  } | null;
  /** Click: select one cell; `extend` (Shift) grows the current range; `add` (Ctrl/Cmd) starts another range. */
  select(addr: CellAddr, opts?: {
    readonly extend?: boolean;
    readonly add?: boolean;
  }): void;
  /** Select a whole range with its top-left cell active; `add` keeps the other ranges. */
  selectRange(range: CellRange, opts?: {
    readonly add?: boolean;
    readonly active?: CellAddr;
  }): void;
  selectAll(): void;
  /** Header click: whole rows `from`..`to`. */
  selectRows(from: number, to: number, opts?: {
    readonly add?: boolean;
  }): void;
  /** Header click: whole columns `from`..`to`. */
  selectCols(from: number, to: number, opts?: {
    readonly add?: boolean;
  }): void;
  /**
   * Keyboard move by `dRow`/`dCol`. `extend` moves the range's far corner instead of the
   * active cell; `jump` (Ctrl/Cmd) goes to the edge of the data block, like Excel.
   */
  move(dRow: number, dCol: number, opts?: {
    readonly extend?: boolean;
    readonly jump?: boolean;
  }): void;
  /** Where Ctrl+Arrow lands: the end of the current data run, the start of the next one, or the sheet edge. */
  jumpTarget(from: CellAddr, dRow: number, dCol: number): CellAddr;
  /** Name box: jump to `"B20"` or select `"A1:C5"`. Returns false when the text is not an address. */
  goTo(text: string): boolean;
  /** Start editing the active cell. `draft` replaces its content (typing); without it the current input is kept (F2). */
  startEdit(mode: EditMode, draft?: string, origin?: EditOrigin): void;
  setDraft(draft: string, origin?: EditOrigin): void;
  cancelEdit(): void;
  /** While a formula is being typed and ends in an operator, a click inserts a reference instead of moving. */
  wantsReference(): boolean;
  /** Append a reference (`B3` or `B3:C9`) to the formula being typed. */
  insertReference(range: CellRange): void;
  /**
   * Write the draft to the active cell (or, with `fillSelection`, to every selected cell,
   * Ctrl+Enter), then move the active cell. The cell keeps its format.
   */
  commitEdit(direction?: MoveDirection | null, opts?: {
    readonly fillSelection?: boolean;
  }): void;
  /** Set one cell's input from code (an API for hosts and tests). */
  setInput(row: number, col: number, input: string): void;
  /** Delete / Backspace: empty every selected cell, keeping formats. */
  clearContents(): void;
  /** Rewrite the format of every selected cell (empty cells included, so a typed value picks it up). */
  updateFormat(fn: (format: CellFormat) => CellFormat): void;
  /** Bold / italic: on for all when the active cell lacks it, off for all otherwise. */
  toggleFlag(flag: FormatFlag): void;
  setAlign(align: Align | undefined): void;
  setNumberFormat(num: NumberFormat): void;
  /** The decimals buttons: one more or one fewer fraction digit, from the format's current count. */
  stepDecimals(delta: 1 | -1): void;
  /** Copy (or cut) the current range: returns the TSV for the system clipboard and remembers formulas for an internal paste. */
  copy(cut?: boolean): string;
  /**
   * Paste at the current range. Text this sheet copied pastes its formulas (shifted) and
   * formats; any other text pastes as typed input. A selection that is a whole multiple of
   * the copied block is tiled with it. A cut's source is cleared, once.
   */
  paste(text: string): void;
  /** Esc after a copy: drop the dashed outline. */
  clearClipMark(): void;
  /** Fill-handle release: extend the current range to `target` with series, shifted formulas or copies. */
  fill(target: CellRange, direction: FillDirection): void;
  /**
   * Sort rows by the active column. A multi-cell selection sorts just that block; a single
   * cell sorts the whole data region below the frozen header rows. Formulas move with their
   * row, references shifted like a copy.
   */
  sort(direction: SortDirection): void;
  resizeColumn(col: number, width: number): void;
  setFreeze(freeze: Freeze): void;
  undo(): void;
  redo(): void;
  private forEachSelected;
  /**
   * One undoable step. `write` stages a cell (reads inside the step see staged cells);
   * nothing touches the engine until the step ends, then all writes land in one
   * recalculation. A step that changes nothing leaves no history.
   */
  private transact;
}
//#endregion