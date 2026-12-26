import { NavRow } from "../core/model.js";
import { NavRowState } from "../react/nav-tree.js";
import "../react/index.js";
//#region src/ui/nav-row.d.ts
/** Which item rows show the create button (S137); see {@link NavRowOptions.createOn}. */
export type NavCreateOn = "parents" | "all" | ((row: NavRow<unknown>, state: NavRowState) => boolean);
/**
 * Which section headers show the create button (S137); see {@link NavRowOptions.createOnSections}. Only section rows
 * reach the function.
 */
export type NavCreateOnSections = boolean | ((row: Extract<NavRow<unknown>, {
  kind: "section";
}>, state: NavRowState) => boolean);
/** Optional extras for a row: the "+" action of a section or item (S54, S137). */
export interface NavRowOptions {
  /** "New …" in a section header or on an item row (which ones: `createOn`); shown on hover next to the menu. */
  readonly onCreate?: (row: NavRow<unknown>) => void;
  /** Label of the create button; default "New". */
  readonly createLabel?: (row: NavRow<unknown>) => string;
  /**
   * Which item rows show the create button while `onCreate` is set: `"parents"` only rows with children (as before),
   * `"all"` every item row, leaves too (a page tree where any page can get a first sub-page), or a test per row (only
   * the rows of one section, never a locked item). Section headers follow `createOnSections`.
   * @default "parents"
   */
  readonly createOn?: NavCreateOn;
  /**
   * Which section headers show the create button while `onCreate` is set: `true` every header (as before), `false`
   * none, or a test per header (only the section the person may add to: a "Shared with me" section of pages owned by
   * others shows no "+"). Kept apart from `createOn` so an existing `createOn` function keeps seeing item rows only.
   * @default true
   */
  readonly createOnSections?: NavCreateOnSections;
}
/** The styled row; pass as `renderRow={(row, state) => <NavRowView row={row} state={state} />}` or use `SidebarNav`. */
export declare function NavRowView<T>({ row, state, options }: {
  /** The row to draw, as `NavTree` hands it to `renderRow`. */
  readonly row: NavRow<T>;
  /** The row's state, as `NavTree` hands it to `renderRow`. */
  readonly state: NavRowState;
  /**
   * The create button on section headers and item rows (which ones: `createOn`).
   * @default {}
   */
  readonly options?: NavRowOptions;
}): import("react/jsx-runtime").JSX.Element;
//#endregion