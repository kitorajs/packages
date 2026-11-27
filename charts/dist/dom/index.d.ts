import { CHART_EXPORT_FORMATS, ChartExportFormat, ChartExportOptions, chartFileName, chartPlotSvg, downloadBlob, exportChartPng, exportChartSvg } from "./export.js";
//#region src/dom/index.d.ts
/** Calls `onWidth` with the element's content width now and on every resize; returns the disconnect. */
export declare function observeWidth(element: Element, onWidth: (width: number) => void): () => void;
/** The pointer's position relative to `element`'s top-left corner, minus an optional plot offset. */
export declare function localPoint(element: Element, clientX: number, clientY: number, offset?: {
  readonly left: number;
  readonly top: number;
}): {
  x: number;
  y: number;
};
/** The element's text direction: the nearest `dir` attribute on it or an ancestor, else the CSS `direction`. For plots that place text by hand. */
export declare function elementDirection(element: Element): "ltr" | "rtl";
//#endregion
export { CHART_EXPORT_FORMATS, type ChartExportFormat, type ChartExportOptions, chartFileName, chartPlotSvg, downloadBlob, exportChartPng, exportChartSvg };