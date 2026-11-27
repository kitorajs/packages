import { ChartTable, LegendItem, LegendPosition, TooltipRow } from "../core/chart.js";
import { ChartExportFormat, ChartExportOptions } from "../dom/export.js";
import { ButtonHTMLAttributes, ReactNode, Ref, RefObject } from "react";
//#region src/ui/frame.d.ts
/** The styleable parts of the frame; `classNames` adds classes per part. */
export type ChartPart = "root" | "header" | "title" | "description" | "actions" | "tableToggle" | "export" | "legend" | "plot" | "table";
/** Extra classes per frame part, merged onto that part's own classes. */
export type ChartClassNames = Partial<Record<ChartPart, string>>;
/** Controlled / uncontrolled table view. */
export interface TableViewOptions {
  /** Show the table instead of the plot (controlled). */
  readonly showTable?: boolean;
  /**
   * Whether the table shows at first (uncontrolled).
   * @default false
   */
  readonly defaultShowTable?: boolean;
  /** Called when the reader switches between plot and table, with `true` for the table. */
  readonly onShowTableChange?: (showTable: boolean) => void;
}
interface ChartContextValue {
  readonly titleId: string;
  readonly title: string;
  readonly summary?: string;
  readonly table: ChartTable;
  readonly showTable: boolean;
  readonly setShowTable: (next: boolean) => void;
  readonly classNames: ChartClassNames;
  /** The figure element, for parts that read the drawn chart (the export buttons, also from a portaled menu). */
  readonly figureRef: RefObject<HTMLElement | null>;
}
/** The frame's state for custom parts (title id, table, table view). Throws outside `Chart.Root`. */
export declare function useChartFrame(): ChartContextValue;
/** Props of `Chart.Root`. */
export interface ChartRootProps extends TableViewOptions {
  /** The chart's name; screen readers always hear it (render `Chart.Title` to show it). */
  readonly title: string;
  /** What the chart shows in words, for screen readers; defaults to the title. */
  readonly summary?: string;
  /** The chart's numbers as a table, for the table view and screen readers. */
  readonly table: ChartTable;
  /**
   * Whether marks animate in (the reader's reduced-motion setting still wins).
   * @default true
   */
  readonly animate?: boolean;
  /** Classes added to the figure element. */
  readonly className?: string;
  /**
   * Extra classes per frame part.
   * @default {}
   */
  readonly classNames?: ChartClassNames;
  /** The frame's parts: header, legend, plot and the screen reader table. */
  readonly children: ReactNode;
}
/** The figure: provides the frame state, mounts the chart styles. `data-view` is `chart` or `table`. */
declare function Root({ title, summary, table, animate, className, classNames, showTable: controlled, defaultShowTable, onShowTableChange, children }: ChartRootProps): import("react/jsx-runtime").JSX.Element;
/** The caption row: title block on the left, actions on the right. */
declare function Header({ className, children }: {
  /** Classes added to the caption row. */
  readonly className?: string;
  /** The title block and the actions. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The title (and an optional description under it); `hidden` keeps it for screen readers only. */
declare function Title({ hidden, description, className }: {
  /** Whether to hide the title visually, keeping it for screen readers. */
  readonly hidden?: boolean;
  /** A line shown under the title. */
  readonly description?: ReactNode;
  /** Classes added to the title text. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A muted line under the title. */
declare function Description({ className, children }: {
  /** Classes added to the description. */
  readonly className?: string;
  /** The description text. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The header's control strip (a range picker, a mode switch, the Table toggle). */
declare function Actions({ className, children }: {
  /** Classes added to the control strip. */
  readonly className?: string;
  /** The controls. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Swaps the plot for the data table. `aria-pressed` and `data-state` (`on` / `off`) show the view. */
declare function TableToggle({ className, children }: {
  /** Classes added to the button. */
  readonly className?: string;
  /** Replaces the button's content (a table icon and "Table"). */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Props of `Chart.Export`; other button attributes (and a ref) pass to the button, so a menu item can render it. */
export interface ChartExportProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className" | "type"> {
  /** The file format. */
  readonly format: ChartExportFormat;
  /** The file name; default the title, made file-safe, with the format's extension. */
  readonly fileName?: string;
  /** What the file holds: scale, background, title and legend (see `ChartExportOptions`). */
  readonly options?: ChartExportOptions;
  /** Classes added to the button. */
  readonly className?: string;
  /** Replaces the button's content (a download glyph and the format). */
  readonly children?: ReactNode;
  /** The button element. */
  readonly ref?: Ref<HTMLButtonElement>;
}
/**
 * Downloads the chart as an SVG or PNG file (`exportChartSvg` / `exportChartPng`), named from the title. A plain button
 * like `Chart.TableToggle`, named "Download <title> as PNG"; hidden while the table view shows. A refused PNG (a tainted
 * canvas, a content security policy) is announced in a polite live region; the SVG keeps working.
 */
declare function Export({ format, fileName, options, className, children, onClick: onClickProp, ref, ...rest }: ChartExportProps): import("react/jsx-runtime").JSX.Element | null;
/** The plot box: measures its width and calls `children(width)`, or shows the table in table view. */
declare function Plot({ height, className, children }: {
  /** The plot's height in pixels, kept for the table view; `undefined` lets the plot size itself. */
  readonly height: number | undefined;
  /** Classes added to the plot box. */
  readonly className?: string;
  /** Renders the plot at the measured width in pixels. */
  readonly children: (width: number) => ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The summary sentence and the full table, visually hidden, while the plot is showing. */
declare function ScreenReaderTable(): import("react/jsx-runtime").JSX.Element | null;
/** The frame's legend part: `Legend` with the frame's `legend` class. */
declare function FrameLegend(props: LegendProps): import("react/jsx-runtime").JSX.Element;
/** The frame parts. Rebuild `ChartFrame` (or a chart's chrome) from these to change its layout. */
export declare const Chart: {
  Root: typeof Root;
  Header: typeof Header;
  Title: typeof Title;
  Description: typeof Description;
  Actions: typeof Actions;
  TableToggle: typeof TableToggle;
  Export: typeof Export;
  Legend: typeof FrameLegend;
  Plot: typeof Plot;
  ScreenReaderTable: typeof ScreenReaderTable;
};
/** The frame options every chart accepts and passes to `ChartFrame`. */
export interface ChartFrameOptions extends TableViewOptions {
  /** Whether to hide the title visually; screen readers still hear it. */
  readonly hideTitle?: boolean;
  /** One sentence under the title. */
  readonly description?: ReactNode;
  /** Screen reader summary; each chart has an automatic one. */
  readonly summary?: string;
  /**
   * Whether to show the "Table" toggle in the header. The hidden table for screen readers is always there.
   * @default true
   */
  readonly tableToggle?: boolean;
  /** Whether marks animate in; on unless `false` (the reader's reduced-motion setting still wins). */
  readonly animate?: boolean;
  /** Classes added to the figure element. */
  readonly className?: string;
  /** Extra classes per frame part. */
  readonly classNames?: ChartClassNames;
  /** Extra header controls (a range picker, a mode switch), placed left of the Table toggle. */
  readonly actions?: ReactNode;
  /**
   * Download buttons in the header, one per format, before the Table toggle (`Chart.Export`); none unless set.
   * @default []
   */
  readonly exportFormats?: readonly ChartExportFormat[];
}
/** Picks the frame options out of a chart's props, so each chart forwards the same set. */
export declare function frameOptions(props: ChartFrameOptions): ChartFrameOptions;
/** Props of `ChartFrame`. */
export interface ChartFrameProps extends ChartFrameOptions {
  /** The chart's name; shown in the header and always heard by screen readers. */
  readonly title: string;
  /** The legend node (usually `Chart.Legend`). */
  readonly legend?: ReactNode;
  /**
   * Where the legend sits around the plot, or `none` to leave it out.
   * @default "top"
   */
  readonly legendPosition?: LegendPosition;
  /** The chart's numbers as a table, for the table view and screen readers. */
  readonly table: ChartTable;
  /** The plot; given the measured width. */
  readonly children: (width: number) => ReactNode;
  /** Height of the plot area in pixels, kept when switching to the table so the page does not jump; `undefined` lets the plot size itself. */
  readonly height: number | undefined;
}
/** The preset figure: header (title, actions, Table toggle), legend, plot or table, and the hidden table. Built only from `Chart.*`. */
export declare function ChartFrame({ title, hideTitle, description, summary, legend, legendPosition, table, tableToggle, animate, className, classNames, children, height, actions, exportFormats, showTable, defaultShowTable, onShowTableChange }: ChartFrameProps): import("react/jsx-runtime").JSX.Element;
/** A compact table of the chart's numbers; numeric cells right-aligned in tabular figures. */
export declare function ChartDataTable({ table, caption, className }: {
  /** The columns and rows to show; the first cell of each row is its header. */
  table: ChartTable;
  /** A caption for screen readers (visually hidden). */
  caption?: string;
  /** Classes added to the table element. */
  className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Props of `Legend` and `Chart.Legend`. */
export interface LegendProps {
  /** The entries: one per series or slice, with colour, mark and hidden state. */
  readonly items: readonly LegendItem[];
  /** Makes each entry a toggle button (aria-pressed = visible). */
  readonly onToggle?: (key: string) => void;
  /**
   * `row` wraps entries across; `column` stacks them (for a legend at the right).
   * @default "row"
   */
  readonly layout?: "row" | "column";
  /** Classes added to the list element. */
  readonly className?: string;
  /** Replaces how one entry's content is drawn (the swatch, label and detail). */
  readonly renderItem?: (item: LegendItem) => ReactNode;
}
/** The legend: one button per entry when `onToggle` is set, plain items otherwise. Entries carry `data-hidden`. */
export declare function Legend({ items, onToggle, layout, className, renderItem }: LegendProps): import("react/jsx-runtime").JSX.Element;
/** A series' colour chip, shaped like its mark. */
export declare function Swatch({ color, mark }: {
  /** Any CSS colour. */
  color: string;
  /**
   * The chip's shape: a square (bars, areas), a dot (points), a line or a dashed line.
   * @default "square"
   */
  mark?: LegendItem["mark"];
}): import("react/jsx-runtime").JSX.Element;
/** The default tooltip content: an optional title over swatch / label / value rows. */
export declare function TooltipContent({ title, rows }: {
  /** The heading over the rows (usually the x value). */
  title?: string;
  /** One row per series: swatch, label and formatted value. */
  rows: readonly TooltipRow[];
}): import("react/jsx-runtime").JSX.Element;
/**
 * The floating box, positioned inside the plot at `(x, y)` and flipped to stay within `bounds`
 * (it sits right of the anchor unless that would overflow, then left). `children` replaces the content.
 */
export declare function TooltipBox({ x, y, bounds, title, rows, className, children }: {
  /** The anchor's x in plot-frame pixels. */
  x: number;
  /** The anchor's y in plot-frame pixels; the box centres on it vertically. */
  y: number;
  /** The area the box must stay inside, in pixels. */
  bounds: {
    width: number;
    height: number;
  };
  /** The default content's heading. */
  title?: string;
  /** The default content's rows. */
  rows: readonly TooltipRow[];
  /** Classes added to the box. */
  className?: string;
  /** Replaces the default content. */
  children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Visually hidden, politely announced text: what a keyboard reader hears as they move through the data. */
export declare function LiveRegion({ text }: {
  /** The text to announce; changing it makes screen readers read it. */
  text: string;
}): import("react/jsx-runtime").JSX.Element;
/** The focus ring shared by every interactive plot surface. */
export declare const PLOT_FOCUS = "rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background";
//#endregion
export {};