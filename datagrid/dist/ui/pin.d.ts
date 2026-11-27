import { ColumnAlign, ColumnPin } from "../types.js";
import { CSSProperties } from "react";
//#region src/ui/pin.d.ts
/** True for a pin in the leading group (drawn before the unpinned columns). */
export declare function isLeadingPin(pin: ColumnPin | undefined): pin is 'left' | 'start';
/** True for a pin in the trailing group (drawn after the unpinned columns). */
export declare function isTrailingPin(pin: ColumnPin | undefined): pin is 'right' | 'end';
/** The sticky inset of a pinned cell: a physical side for `left` / `right`, a logical one for `start` / `end`. */
export declare function pinInset(pin: ColumnPin | undefined, offset: number | undefined): CSSProperties;
/** The text alignment of a column's header, cells and footer; no `align` reads as `start`. */
export declare const COLUMN_ALIGN_CLASS: Readonly<Record<ColumnAlign, string>>;
/**
 * The header edge of the last leading or first trailing pinned column: a hairline and a fade over the scrolling columns.
 * Literal strings, so Tailwind sees every class; `left` / `right` are the grid's original look, unchanged.
 */
export declare const PIN_EDGE_HEAD: Readonly<Record<ColumnPin, string>>;
/** The body edge of the same columns: the fade only (the row rule already draws the hairline). */
export declare const PIN_EDGE_CELL: Readonly<Record<ColumnPin, string>>;
//#endregion