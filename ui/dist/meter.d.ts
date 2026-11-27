import { Meter as Meter$1 } from "@kitora/primitives/react";
//#region src/meter.d.ts
/**
 * A meter: a scalar inside a known range (disk used, a strength, a battery), `role="meter"`. A bare number reads as a percentage;
 * `format` and `locale` (`Intl.NumberFormat`) make it a unit, a currency or a compact number, and the same text is the
 * `aria-valuetext`. For progress toward a goal (an upload, a task) use `Progress`. `Meter` draws the track and the
 * indicator after the children; compose `MeterTrack` and `MeterIndicator` yourself for a different bar.
 */
declare function Meter({ className, children, ...props }: Meter$1.Root.Props): import("react/jsx-runtime").JSX.Element;
/** The bare meter root, with no track drawn for you: compose your own `MeterTrack` / `MeterIndicator` inside it. */
declare function MeterRoot({ className, ...props }: Meter$1.Root.Props): import("react/jsx-runtime").JSX.Element;
/** The meter's bar background, full width; holds the `MeterIndicator`. */
declare function MeterTrack({ className, ...props }: Meter$1.Track.Props): import("react/jsx-runtime").JSX.Element;
/** The filled part of the meter's track, as wide as the value's share of the range. */
declare function MeterIndicator({ className, ...props }: Meter$1.Indicator.Props): import("react/jsx-runtime").JSX.Element;
/** The meter's visible name; labels the meter for assistive tech. */
declare function MeterLabel({ className, ...props }: Meter$1.Label.Props): import("react/jsx-runtime").JSX.Element;
/** The meter's formatted value as text, at the end of the label row. */
declare function MeterValue({ className, ...props }: Meter$1.Value.Props): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Meter, MeterIndicator, MeterLabel, MeterRoot, MeterTrack, MeterValue };