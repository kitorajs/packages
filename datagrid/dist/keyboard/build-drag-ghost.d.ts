//#region src/keyboard/build-drag-ghost.d.ts
/**
 * `buildDataGridDragGhost` — small "N row(s)" pill, rendered by the table's
 * DnD-kit row reorder as its drag preview (`useRowReorderDnd`, `preview:
 * 'pill'`). Originally built as the HTML5
 * drag image when reordering rows / cards.
 *
 * Layout-agnostic. The browser's default drag snapshot is the whole
 * source element — a full-width `<tr>` or a 200×200 card produces a
 * giant ghost that smears across the screen. Swap with a 28×28
 * tinted pill positioned near the cursor:
 *
 *   const ghost = buildDataGridDragGhost(selectedIds.length)
 *   document.body.appendChild(ghost)
 *   e.dataTransfer.setDragImage(ghost, 12, 16)
 *   requestAnimationFrame(() => ghost.remove())
 *
 * Browser captures the snapshot before the next frame so the chip
 * can be removed immediately after.
 */
export interface BuildDataGridDragGhostOptions {
  /** Custom label override. Defaults to `"N row" / "N rows"`. */
  label?: string;
  /**
   * Singular noun for `count === 1`.
   * @default "row"
   */
  noun?: string;
  /** Plural noun. Default `nouns + 's'` (so `'card'` → `'cards'`). */
  nouns?: string;
}
/** Builds the small "N rows" pill element used as a drag preview, so a drag shows a chip near the cursor instead of a snapshot of the whole row or card. */
export declare function buildDataGridDragGhost(count: number, options?: BuildDataGridDragGhostOptions): HTMLElement;
//#endregion