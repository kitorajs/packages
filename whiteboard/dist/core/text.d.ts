//#region src/core/text.d.ts
/** Measures the rendered width of `text` at `fontSize` pixels. */
export interface TextMeasurer {
  measure(text: string, fontSize: number): number;
}
/** A DOM-free estimate: good enough for tests and server rendering, replaced in the browser. */
export declare const estimateMeasurer: TextMeasurer;
/** Line height as a multiple of the font size. */
export declare const LINE_HEIGHT = 1.3;
/**
 * Wrap `text` into lines no wider than `maxWidth`. Hard newlines always break; a word longer than the
 * line is split by characters. `maxWidth` of Infinity only breaks on newlines (free text).
 */
export declare function wrapText(text: string, maxWidth: number, fontSize: number, measurer?: TextMeasurer): string[];
/** The width and height a block of free text takes (the text tool sizes its box with it). */
export declare function measureBlock(text: string, fontSize: number, measurer?: TextMeasurer): {
  readonly w: number;
  readonly h: number;
};
//#endregion