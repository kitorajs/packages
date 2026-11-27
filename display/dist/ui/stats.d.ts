import { ReactNode } from "react";
//#region src/ui/stats.d.ts
/** The sparkline colours: `auto` (positive or negative from the trend), `neutral`, `positive`, `negative` and `accent`. */
export declare const SPARK_TONES: readonly ["auto", "neutral", "positive", "negative", "accent"];
/** A sparkline colour: one of `SPARK_TONES`. */
export type SparkTone = (typeof SPARK_TONES)[number];
export interface SparklineProps {
  /** The data points, in order. */
  readonly values: readonly number[];
  /**
   * Width of the drawing in px.
   * @default 96
   */
  readonly width?: number;
  /**
   * Height of the drawing in px.
   * @default 28
   */
  readonly height?: number;
  /**
   * Fill under the line.
   * @default true
   */
  readonly area?: boolean;
  /**
   * A dot on the last point.
   * @default true
   */
  readonly dot?: boolean;
  /**
   * Colour; `auto` picks positive / negative from first → last (inverted with `invert`).
   * @default "auto"
   */
  readonly tone?: SparkTone;
  /**
   * Whether down is good (latency, cost, errors), so a falling line reads positive under `auto`.
   * @default false
   */
  readonly invert?: boolean;
  /** Accessible description; default "Trend from A to B". */
  readonly label?: string;
  /** Class for the chart. */
  readonly className?: string;
}
/** A tiny line chart of a series, coloured by its trend, for stat cards and table cells. */
export declare function Sparkline({ values, width, height, area, dot, tone, invert, label, className }: SparklineProps): import("react/jsx-runtime").JSX.Element;
export interface TrendBadgeProps {
  /** The value now. */
  readonly current: number;
  /** The value to compare against. */
  readonly previous: number;
  /**
   * Down is good (latency, cost, errors).
   * @default false
   */
  readonly invert?: boolean;
  /** Text after the ratio (`vs last week`). */
  readonly suffix?: ReactNode;
  /** Format the ratio yourself; default the formatter adapter's `ratio` (`+12.5%`). */
  readonly format?: (ratio: number | null) => string;
  /** Class for the badge. */
  readonly className?: string;
}
/** The change from `previous` to `current` as an arrow and a signed ratio (`+12.5%`), coloured good or bad. */
export declare function TrendBadge({ current, previous, invert, suffix, format, className }: TrendBadgeProps): import("react/jsx-runtime").JSX.Element;
/** A class per part of the `StatCard` preset, merged after the part's own classes. */
export interface StatCardClassNames {
  /** Class for the card. */
  readonly root?: string;
  /** Class for the label row. */
  readonly label?: string;
  /** Class for the value row. */
  readonly value?: string;
  /** Class for the trend badge. */
  readonly trend?: string;
  /** Class for the footnote. */
  readonly footnote?: string;
}
export interface StatCardProps {
  /** What the value measures. */
  readonly label: ReactNode;
  /** The formatted headline value. */
  readonly value: ReactNode;
  /** Numbers for the trend badge: the current and previous raw values. */
  readonly current?: number;
  /** The previous raw value, compared with `current` for the trend badge. */
  readonly previous?: number;
  /** Whether down is good (latency, cost, errors), for the trend and the sparkline. */
  readonly invert?: boolean;
  /** Text after the trend ratio (`vs last week`). */
  readonly trendSuffix?: ReactNode;
  /** Series for the sparkline. */
  readonly series?: readonly number[];
  /** An icon before the label. */
  readonly icon?: ReactNode;
  /** A small line under the value (a breakdown, a source). */
  readonly footnote?: ReactNode;
  /** Makes the card a link or button-like surface. */
  readonly href?: string;
  /** Class for the card. */
  readonly className?: string;
  /** A class per part: root, label, value, trend, footnote. */
  readonly classNames?: StatCardClassNames;
}
/** The card frame: a `<div>`, or an `<a>` with `href`. */
declare function StatCardRoot({ children, href, className }: {
  readonly children: ReactNode;
  readonly href?: string | undefined;
  readonly className?: string | undefined;
}): import("react/jsx-runtime").JSX.Element;
declare function StatCardLabel({ children, icon, className }: {
  readonly children: ReactNode;
  readonly icon?: ReactNode;
  readonly className?: string | undefined;
}): import("react/jsx-runtime").JSX.Element;
/** The headline value, with an optional chart (a `Sparkline`) on its right. */
declare function StatCardValue({ children, chart, className }: {
  readonly children: ReactNode;
  readonly chart?: ReactNode;
  readonly className?: string | undefined;
}): import("react/jsx-runtime").JSX.Element;
declare function StatCardFootnote({ children, className }: {
  readonly children: ReactNode;
  readonly className?: string | undefined;
}): import("react/jsx-runtime").JSX.Element;
/** The preset: Root › Label › Value (+ Sparkline) › TrendBadge › Footnote. Built only from the public parts. */
declare function StatCardPreset({ label, value, current, previous, invert, trendSuffix, series, icon, footnote, href, className, classNames }: StatCardProps): import("react/jsx-runtime").JSX.Element;
/** A metric card: label, headline value with an optional sparkline, a trend badge and a footnote. Compose your own from `StatCard.Root`, `Label`, `Value`, `Trend`, `Sparkline` and `Footnote`. */
export declare const StatCard: typeof StatCardPreset & {
  Root: typeof StatCardRoot;
  Label: typeof StatCardLabel;
  Value: typeof StatCardValue;
  Trend: typeof TrendBadge;
  Sparkline: typeof Sparkline;
  Footnote: typeof StatCardFootnote;
};
export interface KpiTileProps {
  /** What the value measures. */
  readonly label: ReactNode;
  /** The formatted headline value. */
  readonly value: ReactNode;
  /** The current raw value, for the trend badge. */
  readonly current?: number;
  /** The previous raw value, compared with `current` for the trend badge. */
  readonly previous?: number;
  /** Whether down is good (latency, cost, errors), for the trend and the sparkline. */
  readonly invert?: boolean;
  /** Series for the sparkline strip. */
  readonly series?: readonly number[];
  /** Progress toward a goal: 0–1. Draws a bar under the value. */
  readonly progress?: number;
  /** Text for the goal (`of $120K target`). */
  readonly target?: ReactNode;
  /** Class for the tile. */
  readonly className?: string;
}
/** A compact tile: label over value with the trend inline, an optional sparkline strip and goal bar. Designed to sit in a row joined by dividers. */
export declare function KpiTile({ label, value, current, previous, invert, series, progress, target, className }: KpiTileProps): import("react/jsx-runtime").JSX.Element;
/** A row of KPI tiles joined by dividers in one bordered strip; wraps to 2 columns on narrow screens. */
export declare function KpiStrip({ children, className }: {
  /** The `KpiTile`s. */
  readonly children: ReactNode;
  /** Class for the strip. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Responsive grid for stat cards: 1 → 2 → `columns`. */
export declare function StatGrid({ children, columns, className }: {
  /** The stat cards. */
  readonly children: ReactNode;
  /**
   * Columns on wide screens.
   * @default 4
   */
  readonly columns?: 2 | 3 | 4;
  /** Class for the grid. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};