import { NavRow } from "../core/model.js";
import { NavRowState } from "../react/nav-tree.js";
import "../react/index.js";
//#region src/ui/nav-row.d.ts
/** Optional extras for a row: the "+" action of a section or item (S54). */
export interface NavRowOptions {
  /** "New …" in a section header or on an item with children; shown on hover next to the menu. */
  readonly onCreate?: (row: NavRow<unknown>) => void;
  /** Label of the create button; default "New". */
  readonly createLabel?: (row: NavRow<unknown>) => string;
}
/** The styled row; pass as `renderRow={(row, state) => <NavRowView row={row} state={state} />}` or use `SidebarNav`. */
export declare function NavRowView<T>({ row, state, options }: {
  /** The row to draw, as `NavTree` hands it to `renderRow`. */
  readonly row: NavRow<T>;
  /** The row's state, as `NavTree` hands it to `renderRow`. */
  readonly state: NavRowState;
  /**
   * The create button on section headers and parent items.
   * @default {}
   */
  readonly options?: NavRowOptions;
}): import("react/jsx-runtime").JSX.Element;
//#endregion