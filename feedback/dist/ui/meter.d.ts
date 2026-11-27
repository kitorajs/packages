import { MeterFormatter, MeterRange, MeterState, MeterZone } from "../core/meter.js";
import "../core/index.js";
import { LINEAR_PROGRESS_SIZES, ProgressTone } from "./progress.js";
import { CSSProperties, ReactNode } from "react";
//#region src/ui/meter.d.ts
/** The tone each zone paints with; pass `tones` to change any of them. */
export declare const DEFAULT_METER_TONES: { readonly [Z in MeterZone]: ProgressTone; };
/** A class per part, merged after the part's own classes. */
export interface MeterClassNames {
  readonly root?: string;
  readonly label?: string;
  readonly value?: string;
  readonly track?: string;
  readonly indicator?: string;
}
/** What every part reads: the computed state, its text and tone. */
export interface MeterContextValue {
  readonly state: MeterState;
  readonly text: string;
  readonly tone: ProgressTone;
  readonly size: keyof typeof LINEAR_PROGRESS_SIZES;
  readonly classNames: MeterClassNames;
}
/** The meter a part is inside; parts throw outside `Meter.Root`, where they have nothing to draw. */
export declare function useMeter(): MeterContextValue;
export interface MeterRootProps extends MeterRange {
  /**
   * The value text, shown by `Meter.Value` and read as aria-valuetext; the default is the rounded percent.
   * @default `percentMeterFormat`
   */
  readonly format?: MeterFormatter;
  /** Tone per zone (merged over {@link DEFAULT_METER_TONES}). */
  readonly tones?: Partial<{ readonly [Z in MeterZone]: ProgressTone; }>;
  /**
   * Track height.
   * @default "md"
   */
  readonly size?: keyof typeof LINEAR_PROGRESS_SIZES;
  /** Accessible name when there is no `Meter.Label` inside. */
  readonly "aria-label"?: string;
  /** Classes on the root grid. */
  readonly className?: string;
  /**
   * A class per part, read by every part inside.
   * @default {}
   */
  readonly classNames?: MeterClassNames;
  /** Inline style on the root. */
  readonly style?: CSSProperties;
  /** The parts: `Meter.Label`, `.Value`, `.Track` (or `.Segments`), `.Ring`. */
  readonly children?: ReactNode;
}
declare function Root({ value, min, max, low, high, optimum, format, tones, size, "aria-label": ariaLabel, className, classNames, style, children }: MeterRootProps): import("react/jsx-runtime").JSX.Element;
declare function Label({ className, children }: {
  readonly className?: string;
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export interface MeterValueProps {
  /** Classes on the value text. */
  readonly className?: string;
  /** Replace the formatted text; receives the state and the formatter's text. */
  readonly children?: (state: MeterState, text: string) => ReactNode;
}
declare function Value({ className, children }: MeterValueProps): import("react/jsx-runtime").JSX.Element;
declare function Track({ className, children }: {
  readonly className?: string;
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
declare function Indicator({ className, style }: {
  readonly className?: string;
  readonly style?: CSSProperties;
}): import("react/jsx-runtime").JSX.Element;
/** How many of `count` cells a meter at `percent` fills: any value above the minimum lights at least one, only the maximum lights all. */
export declare function filledSegments(percent: number, count: number): number;
export interface MeterSegmentsProps {
  /** Number of cells. */
  readonly count: number;
  /** Classes on the row. */
  readonly className?: string;
  /** Classes on every cell (filled cells carry `data-filled`). */
  readonly segmentClassName?: string;
}
/** The meter drawn as `count` cells instead of one bar; hidden from assistive tech (the root already says the value). */
declare function Segments({ count, className, segmentClassName }: MeterSegmentsProps): import("react/jsx-runtime").JSX.Element;
export interface MeterRingProps {
  /**
   * Diameter, px.
   * @default 56
   */
  readonly size?: number;
  /**
   * Stroke width, px.
   * @default 6
   */
  readonly thickness?: number;
  /**
   * Whether the meter's text shows in the middle.
   * @default true
   */
  readonly showValue?: boolean;
  /** Replace the middle text; receives the state and the formatter's text. */
  readonly children?: (state: MeterState, text: string) => ReactNode;
  /** Classes on the ring's box. */
  readonly className?: string;
}
/** The meter drawn as a ring; the middle text is hidden from assistive tech (the root already carries it as aria-valuetext). */
declare function Ring({ size, thickness, showValue, children, className }: MeterRingProps): import("react/jsx-runtime").JSX.Element;
export interface MeterProps extends Omit<MeterRootProps, "children"> {
  /** The visible label; also the accessible name. */
  readonly label?: ReactNode;
  /** Show the value text on the right (default true). */
  readonly showValue?: boolean;
}
/** The preset: label, value and bar, built only from the public parts (`Meter.Root` … `Meter.Indicator`). */
declare function MeterPreset({ label, showValue, ...root }: MeterProps): import("react/jsx-runtime").JSX.Element;
/** `<Meter>` is the preset; `Meter.Root`, `.Label`, `.Value`, `.Track` and `.Indicator` are the parts it is built from, `.Segments` draws the bar as cells and `.Ring` as an arc. */
export declare const Meter: typeof MeterPreset & {
  Root: typeof Root;
  Label: typeof Label;
  Value: typeof Value;
  Track: typeof Track;
  Indicator: typeof Indicator;
  Segments: typeof Segments;
  Ring: typeof Ring;
};
//#endregion
export {};