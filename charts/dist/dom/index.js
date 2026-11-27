import { CHART_EXPORT_FORMATS, chartFileName, chartPlotSvg, downloadBlob, exportChartPng, exportChartSvg } from "./export.js";
//#region src/dom/index.ts
/** Calls `onWidth` with the element's content width now and on every resize; returns the disconnect. */
function observeWidth(element, onWidth) {
	onWidth(element.clientWidth);
	const observer = new ResizeObserver((entries) => {
		const next = entries[0]?.contentRect.width;
		if (next !== void 0) onWidth(Math.round(next));
	});
	observer.observe(element);
	return () => observer.disconnect();
}
/** The pointer's position relative to `element`'s top-left corner, minus an optional plot offset. */
function localPoint(element, clientX, clientY, offset = {
	left: 0,
	top: 0
}) {
	const box = element.getBoundingClientRect();
	return {
		x: clientX - box.left - offset.left,
		y: clientY - box.top - offset.top
	};
}
/** The element's text direction: the nearest `dir` attribute on it or an ancestor, else the CSS `direction`. For plots that place text by hand. */
function elementDirection(element) {
	const dir = element.closest("[dir]")?.getAttribute("dir");
	if (dir === "rtl" || dir === "ltr") return dir;
	return getComputedStyle(element).direction === "rtl" ? "rtl" : "ltr";
}
//#endregion
export { CHART_EXPORT_FORMATS, chartFileName, chartPlotSvg, downloadBlob, elementDirection, exportChartPng, exportChartSvg, localPoint, observeWidth };
