//#region src/dom/measure.ts
/** Font the default measurer uses; matches the styled grid's cell text (13px, system sans). */
const DEFAULT_MEASURE_FONT = "13px ui-sans-serif, system-ui, sans-serif";
/** Average glyph width the measurer falls back to when no canvas context exists (px per character). */
const FALLBACK_CHAR_WIDTH = 7;
/** A measurer that draws on one off-screen canvas, created on first use. */
function canvasTextMeasurer(font = DEFAULT_MEASURE_FONT) {
	let canvas = null;
	return (text, bold) => {
		canvas ??= document.createElement("canvas");
		const ctx = canvas.getContext("2d");
		if (!ctx) return text.length * 7;
		ctx.font = bold ? `600 ${font}` : font;
		return ctx.measureText(text).width;
	};
}
//#endregion
export { DEFAULT_MEASURE_FONT, FALLBACK_CHAR_WIDTH, canvasTextMeasurer };
