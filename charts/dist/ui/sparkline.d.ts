//#region src/ui/sparkline.d.ts
/** Props of `Sparkline`. */
export interface SparklineProps {
  /** The points in order; `null` is a gap. */
  readonly values: readonly (number | null)[];
  /** What the line is, for screen readers ("Weekly signups"); the summary adds the range and last value. */
  readonly label: string;
  /**
   * How the values are drawn.
   * @default "line"
   */
  readonly type?: "line" | "area" | "bar";
  /** Fixed width in pixels; defaults to the container's width. */
  readonly width?: number;
  /**
   * Height in pixels.
   * @default 24
   */
  readonly height?: number;
  /** Any CSS colour; defaults to the palette's first series colour. */
  readonly color?: string;
  /** Dot the last value. Default on for lines and areas. */
  readonly showLast?: boolean;
  /** Dot the lowest and highest values. */
  readonly showExtremes?: boolean;
  /**
   * Bars below this value use the negative colour.
   * @default 0
   */
  readonly baseline?: number;
  /** Optional labels per value, for the hover read-out ("Mon", "Tue"). */
  readonly labels?: readonly string[];
  /**
   * Formats values in the hover read-out and the screen reader summary.
   * @default formats.number
   */
  readonly formatValue?: (value: number) => string;
  /** Classes added to the wrapper element. */
  readonly className?: string;
}
/** A tiny line, area or bar chart sized like a word. */
export declare function Sparkline(props: SparklineProps): import("react/jsx-runtime").JSX.Element;
//#endregion