import { ColumnPin, DataGridColumnGroup } from "../types.js";
//#region src/ui/column-groups.d.ts
/** The side a column is pinned to, or `none`; a group never spans across a pin boundary. */
export type PinSegment = ColumnPin | 'none';
/** One cell of a column-group header row: the group (or an empty filler), its spans, the columns it covers and its pin side. */
export interface GroupHeaderCell<Id extends string = string> {
  /** Stable React key: the group id (or `empty`) plus the first column it covers. */
  key: string;
  /** The group, or null for an empty cell over columns with no group at this level. */
  group: DataGridColumnGroup<Id> | null;
  colSpan: number;
  rowSpan: number;
  /** The visible column ids under the cell, in drawn order. */
  columnIds: string[];
  pin: PinSegment;
}
export interface GroupedColumn {
  id: string;
  pin?: ColumnPin | undefined;
}
/** Column id → the id of its innermost group (the column reorder rule keeps a column inside it). */
export declare function innermostGroupOf<Id extends string>(groups: readonly DataGridColumnGroup<Id>[]): Map<string, string>;
/** The header rows above the leaf headers, top row first; empty when no visible column belongs to a group. */
export declare function columnGroupRows<Id extends string>(groups: readonly DataGridColumnGroup<Id>[], columns: readonly GroupedColumn[]): GroupHeaderCell<Id>[][];
//#endregion