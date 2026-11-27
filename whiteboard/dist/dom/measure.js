import { estimateMeasurer } from "../core/text.js";
//#region src/dom/measure.ts
/** The font stack the default shape renderer draws text with. */
const BOARD_FONT = "ui-sans-serif, system-ui, sans-serif";
/** A text measurer that reads real glyph widths from a 2D canvas; the core estimate where no canvas exists. */
function canvasMeasurer(fontFamily = BOARD_FONT) {
	if (typeof document === "undefined") return estimateMeasurer;
	const ctx = document.createElement("canvas").getContext("2d");
	if (!ctx) return estimateMeasurer;
	const cache = /* @__PURE__ */ new Map();
	return { measure(text, fontSize) {
		const key = `${fontSize}|${text}`;
		const hit = cache.get(key);
		if (hit !== void 0) return hit;
		ctx.font = `${fontSize}px ${fontFamily}`;
		const w = ctx.measureText(text).width;
		if (cache.size > 4e3) cache.clear();
		cache.set(key, w);
		return w;
	} };
}
/** A measurer in the page's own font (the mind map and org chart draw their text as HTML). */
function pageFontMeasurer() {
	if (typeof document === "undefined") return estimateMeasurer;
	return canvasMeasurer(getComputedStyle(document.body).fontFamily || "ui-sans-serif, system-ui, sans-serif");
}
//#endregion
export { BOARD_FONT, canvasMeasurer, pageFontMeasurer };
