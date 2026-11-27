//#region src/dom/measure.d.ts
/** Width in px of `text` as a cell draws it (`bold` cells are wider). */
export type TextMeasurer = (text: string, bold: boolean) => number;
/** Font the default measurer uses; matches the styled grid's cell text (13px, system sans). */
export declare const DEFAULT_MEASURE_FONT = "13px ui-sans-serif, system-ui, sans-serif";
/** Average glyph width the measurer falls back to when no canvas context exists (px per character). */
export declare const FALLBACK_CHAR_WIDTH = 7;
/** A measurer that draws on one off-screen canvas, created on first use. */
export declare function canvasTextMeasurer(font?: string): TextMeasurer;
//#endregion