import { BuilderDoc, BuilderItemKind } from "./types.js";
import { PaletteEntry } from "./catalog.js";
//#region src/core/dnd.d.ts
/** The palette's dnd container; drops never land here. */
export declare const PALETTE_CONTAINER = "fb:palette";
/** The dnd id of a palette entry's drag source. */
export declare const paletteDragId: (type: string) => string;
/** The palette type a dnd id names, else null. */
export declare const paletteTypeOf: (dndId: string) => string | null;
/** The dnd id of a builder container (`ROOT_ID` or a section / step id). */
export declare const containerDndId: (containerId: string) => string;
/** The builder container a dnd container id names, else null. */
export declare const containerOf: (dndId: string) => string | null;
/** The item kind a palette entry makes. */
export declare function entryKind(palette: readonly PaletteEntry[], type: string): BuilderItemKind;
/** What kind of item a drag source (by dnd id) would place: a palette entry's, or the dragged item's own. */
export declare function sourceKind(doc: BuilderDoc, palette: readonly PaletteEntry[], sourceId: string): BuilderItemKind | null;
/** May the drag source `sourceId` drop into the builder container `containerId`? */
export declare function acceptsDrop(doc: BuilderDoc, palette: readonly PaletteEntry[], containerId: string, sourceId: string): boolean;
/** Where a drop lands in `containerId`: before / after the item `targetId`, or at the end. Null for an unknown container. */
export declare function dropIndex(doc: BuilderDoc, containerId: string, targetId: string | null, position: string): number | null;
/** A place in the document: container plus index. */
export interface Placement {
  readonly containerId: string;
  readonly index: number;
}
/**
 * Where a clicked (not dragged) palette entry lands: into the selected section /
 * step when one is selected, else right after the selected item when it may sit
 * there, else at the end of the form (or of the last step of a wizard). Null
 * when nowhere takes it.
 */
export declare function clickPlacement(doc: BuilderDoc, palette: readonly PaletteEntry[], selectedId: string | null, entryType: string): Placement | null;
//#endregion