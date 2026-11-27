import { CellAddr } from "../core/address.js";
import { CellData } from "../core/engine.js";
import { CellRecord, SheetChange, SpreadsheetInit, SpreadsheetState, SpreadsheetStore } from "../core/store.js";
import { RefObject } from "react";
//#region src/react/store-hooks.d.ts
/**
 * Optional control over a `useSpreadsheet` store's cells. Leave `cells` out and the store
 * owns them (uncontrolled; `onCellsChange` still reports). Pass `cells` and the host owns
 * them: every user change is reported through `onCellsChange`, and whenever the host passes
 * a `cells` object other than the one it was last given, the sheet is replaced by it.
 */
export interface SpreadsheetControl {
  /** The sheet's cells by A1 address, owned by the host (controlled). */
  readonly cells?: CellRecord;
  /** Every data change with the full cell record after it. Skipped for the host's own `cells` loads. */
  readonly onCellsChange?: (cells: Record<string, CellData>, change: SheetChange) => void;
  /** Every data change as the written cells only (cheaper than `onCellsChange` on large sheets). */
  readonly onChange?: (change: SheetChange) => void;
}
/** A store that lives as long as the component; `init` is read once. See `SpreadsheetControl` for controlled cells. */
export declare function useSpreadsheet(init?: SpreadsheetInit | (() => SpreadsheetInit), control?: SpreadsheetControl): SpreadsheetStore;
/** The store's current snapshot; re-renders on every change. */
export declare function useSheetState(store: SpreadsheetStore): SpreadsheetState;
/** What the mounted grid lets its neighbours do. */
export interface GridApi {
  /** Return keyboard focus to the grid (after the formula bar or a toolbar button). */
  readonly focus: () => void;
  /** Scroll a cell into view beside the frozen panes. */
  readonly reveal: (addr: CellAddr) => void;
}
/** What the parts around a grid share. `api` is filled once the grid mounts. */
export interface SpreadsheetContextValue {
  readonly store: SpreadsheetStore;
  readonly api: RefObject<GridApi | null>;
}
/** The context `SpreadsheetProvider` fills with its store and grid handle; read it with `useSpreadsheetContext`. */
export declare const SpreadsheetContext: import("react").Context<SpreadsheetContextValue | null>;
/** The surrounding `<SpreadsheetProvider>`'s store and grid handle. Throws outside one. */
export declare function useSpreadsheetContext(): SpreadsheetContextValue;
/** The surrounding provider's store and its live snapshot, for a part of your own. */
export declare function useSpreadsheetState(): {
  readonly store: SpreadsheetStore;
  readonly state: SpreadsheetState;
  readonly api: RefObject<GridApi | null>;
};
//#endregion