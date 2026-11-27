//#region src/palette.d.ts
/**
 * Tabster — group color palette.
 *
 * Stable hash → palette mapping so the same group id always lands on
 * the same color across the dock chip, outliner row, arrange tile, and
 * move-popover heading. Chip text is the 800 shade in light mode: the chip
 * text is 10px over a 15% tint of the strip, where the 700 shade of amber
 * and rose falls below WCAG AA contrast.
 */
export interface TabsterPaletteEntry {
  /** Solid background dot — used for tiny indicators. */
  dot: string;
  /** Soft chip background + text + ring — used for label pills. */
  chip: string;
}
/** The six group colors (`dot` and `chip` Tailwind classes) that {@link paletteFor} picks from. */
export declare const TABSTER_GROUP_PALETTE: ReadonlyArray<TabsterPaletteEntry>;
/** The palette entry for a group id: a stable hash, so the same id always gets the same color. */
export declare function paletteFor(id: string): TabsterPaletteEntry;
//#endregion