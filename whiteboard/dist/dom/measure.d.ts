import { TextMeasurer } from "../core/text.js";
//#region src/dom/measure.d.ts
/** The font stack the default shape renderer draws text with. */
export declare const BOARD_FONT = "ui-sans-serif, system-ui, sans-serif";
/** A text measurer that reads real glyph widths from a 2D canvas; the core estimate where no canvas exists. */
export declare function canvasMeasurer(fontFamily?: string): TextMeasurer;
/** A measurer in the page's own font (the mind map and org chart draw their text as HTML). */
export declare function pageFontMeasurer(): TextMeasurer;
//#endregion