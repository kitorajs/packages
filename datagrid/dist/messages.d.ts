//#region src/messages.d.ts
/** The grid's own words. */
export interface DataGridMessages {
  /**
   * How an editable cell is edited: the shared hint tooltip on pointer rest and keyboard focus of an editable cell, and
   * the cell's accessible description.
   * @default "Double-click or press Enter to edit"
   */
  editHint: string;
  /**
   * The accessible name of a column's help button (`meta.help`, or a description shown as help); `{column}` is the
   * column's header text.
   * @default "About {column}"
   */
  columnHelp: string;
}
/** The grid's words when nothing overrides them. */
export declare const defaultDataGridMessages: DataGridMessages;
/** The defaults, then the provider's words, then the grid's own, key by key. */
export declare function resolveDataGridMessages(...layers: (Partial<DataGridMessages> | undefined)[]): DataGridMessages;
//#endregion