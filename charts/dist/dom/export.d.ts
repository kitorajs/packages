import { TextMeasure } from "../core/measure.js";
//#region src/dom/export.d.ts
/** The formats a chart exports to. */
export type ChartExportFormat = "svg" | "png";
/** Every export format, for pickers and validation. */
export declare const CHART_EXPORT_FORMATS: readonly ChartExportFormat[];
/** Options of `exportChartSvg` and `exportChartPng`. */
export interface ChartExportOptions {
  /** PNG pixel ratio; default `max(2, devicePixelRatio)`. Ignored for SVG. */
  readonly scale?: number;
  /** The background; default the chart's surface colour. `"transparent"` leaves it out. */
  readonly background?: string;
  /**
   * Whether to draw the chart's title above the plot.
   * @default true
   */
  readonly title?: boolean;
  /**
   * Whether to draw the chart's legend (swatches and labels) above the plot.
   * @default true
   */
  readonly legend?: boolean;
  /** Measures the title and legend text for layout; default the kit's estimate. */
  readonly measure?: TextMeasure;
}
/** The plot's <svg>: the first one inside the frame's plot box. */
export declare function chartPlotSvg(figure: HTMLElement): SVGSVGElement | null;
/** A file-safe name from a chart title: "Revenue (EUR), 2026" → "revenue-eur-2026". */
export declare function chartFileName(title: string, format: ChartExportFormat): string;
/** The chart as a standalone SVG document (its text): the plot with its paints resolved, the title and the legend above it. */
export declare function exportChartSvg(figure: HTMLElement, options?: ChartExportOptions): string;
/**
 * The chart as a PNG: the exported SVG drawn into a canvas at `scale` (default `max(2, devicePixelRatio)`). Rejects with
 * a clear message when the browser refuses (a tainted canvas, a content security policy that blocks `blob:` images).
 */
export declare function exportChartPng(figure: HTMLElement, options?: ChartExportOptions): Promise<Blob>;
/** Saves a blob as a file through a temporary link (the browser's download). */
export declare function downloadBlob(blob: Blob, fileName: string, doc?: Document): void;
//#endregion