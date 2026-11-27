import { Slider as Slider$1 } from "@kitora/primitives/react";
import * as React from "react";
//#region src/slider.d.ts
/** What the styled parts need from the root that the primitives' state does not carry. */
interface SliderStyleContextValue {
  thumbAlignment: NonNullable<Slider$1.Root.Props["thumbAlignment"]>;
}
/** Inside a ui `SliderThumb`: which thumb it is (0 for a single slider, 0 or 1 for a range), for a value label or a part of your own. */
declare function useSliderThumbIndex(): number;
/** Inside a ui `SliderRoot`: how the thumbs sit on the track (`edge` or `center`), which marks of your own need to line up with them. */
declare function useSliderThumbAlignment(): SliderStyleContextValue["thumbAlignment"];
/**
 * The slider's root. Thumbs are edge-aligned by default (Kitora's look: a thumb never pokes out of the
 * control at either end); `thumbAlignment="center"` puts the thumb's centre on the value, and `SliderMarks`
 * follows whichever is set.
 */
declare function SliderRoot({ className, thumbAlignment, ...props }: Slider$1.Root.Props): import("react/jsx-runtime").JSX.Element;
/** A visible name for the slider: names the thumbs' inputs and focuses the thumb when pressed (one thumb). */
declare function SliderLabel({ className, ...props }: Slider$1.Label.Props): import("react/jsx-runtime").JSX.Element;
/** The current value as text ("a – b" for a range, or `children(formattedValues, values)`), in an `<output>`. */
declare function SliderValue({ className, ...props }: Slider$1.Value.Props): import("react/jsx-runtime").JSX.Element;
/** The area that takes pointer presses; holds the track, the marks and the thumbs. */
declare function SliderControl({ className, ...props }: Slider$1.Control.Props): import("react/jsx-runtime").JSX.Element;
/** The rounded track the thumbs move along; goes in `SliderControl` around `SliderRange`. */
declare function SliderTrack({ className, ...props }: Slider$1.Track.Props): import("react/jsx-runtime").JSX.Element;
/** The filled part of the track: from the start to the value, or between a range's two ends. */
declare function SliderRange({ className, ...props }: Slider$1.Indicator.Props): import("react/jsx-runtime").JSX.Element;
/**
 * One handle. Pass `index` for every thumb of a range (the preset does): a `SliderThumbValue` inside reads it to
 * show this thumb's value. Children render inside the thumb, before its hidden range input.
 */
declare function SliderThumb({ className, index, ...props }: Slider$1.Thumb.Props): import("react/jsx-runtime").JSX.Element;
/** When a thumb's value bubble shows: `"active"` while the thumb is hovered, focused from the keyboard or dragged; `"always"` all the time. */
export type SliderShowValue = "active" | "always";
export interface SliderThumbValueProps {
  /** When the bubble shows: while the thumb is active (hovered, focused from the keyboard or dragged) or always. @default "active" */
  show?: SliderShowValue;
  /** Classes for the bubble. */
  className?: string;
  /** Render the text yourself from this thumb's formatted value and value; the default is the formatted value. */
  children?: (formattedValue: string, value: number) => React.ReactNode;
}
/**
 * A bubble with the thumb's formatted value (the root's `format` and `locale`), placed above a horizontal thumb
 * and beside a vertical one. Put it inside a `SliderThumb`. It is `aria-hidden`: the thumb's input already
 * announces the value through `aria-valuetext`. While dragging only the dragged thumb's bubble shows
 * (`data-dragging` on the bubble), so a range does not light up both ends.
 */
declare function SliderThumbValue({ show, className, children }: SliderThumbValueProps): import("react/jsx-runtime").JSX.Element;
/** One mark: a value and an optional label drawn beside the track. */
export interface SliderMark {
  value: number;
  label?: React.ReactNode;
}
export interface SliderMarksProps {
  /** The marks to draw (numbers or `{ value, label }`); omitted, a tick is drawn at every `step`. */
  marks?: readonly (number | SliderMark)[];
  /** The interval of the generated ticks when `marks` is omitted; defaults to the slider's `step`. */
  step?: number;
  /** Classes for the box that holds the marks. */
  className?: string;
  /** Classes for each mark's tick (the dot on the track). */
  tickClassName?: string;
  /** Classes for each mark's label. */
  labelClassName?: string;
}
/** Ticks from `min` to `max` every `step`, rounded to the step's precision so 0.1 steps stay 0.3, not 0.30000000000000004. */
export declare function stepMarks(min: number, max: number, step: number): SliderMark[];
/**
 * Tick marks along the track, with optional labels under a horizontal track and beside a vertical one. Put it in
 * `SliderControl` before the thumbs (so a thumb paints over a tick). Each mark has `data-value` and, when it lies in
 * the filled range (start to the value, or between a range's ends), `data-in-range`. Positions come from the
 * primitives' `valuesToPercents`; with edge-aligned thumbs (the default) a mark sits where a thumb's centre would be
 * at that value. Horizontal marks are placed with `inset-inline-start`, so they mirror in right-to-left text the way
 * the thumbs do; vertical marks grow upward from the bottom. Pressing a mark or its label is a press on the track.
 * The marks are `aria-hidden`; if a label means more than its number, say it in `getAriaValueText`.
 */
declare function SliderMarks({ marks, step, className, tickClassName, labelClassName }: SliderMarksProps): import("react/jsx-runtime").JSX.Element;
/**
 * Accessible-name props for the thumbs. Each thumb renders a nested
 * `<input type="range">`, which is what assistive tech reads, so a name given
 * to the root `<div>` would never be announced: these are forwarded to every
 * thumb's input instead. `getAriaLabel` wins over `aria-label` per thumb
 * (name the two ends of a range: "Minimum price", "Maximum price").
 */
export interface SliderThumbLabelProps {
  /** The name of every thumb's input. */
  "aria-label"?: string;
  /** The id of the element that names every thumb's input. */
  "aria-labelledby"?: string;
  /** Names each thumb by its index (wins over `aria-label`), e.g. "Minimum price" and "Maximum price" for a range. */
  getAriaLabel?: Slider$1.Thumb.Props["getAriaLabel"];
  /** The text a screen reader reads for a thumb's value, from its formatted value, value and index. */
  getAriaValueText?: Slider$1.Thumb.Props["getAriaValueText"];
}
export type SliderProps = Slider$1.Root.Props & SliderThumbLabelProps & {
  /** Tick marks: `"step"` for one at every step, or a list of values / `{ value, label }`. Labels get room under the track. */
  marks?: "step" | readonly (number | SliderMark)[];
  /** A value bubble on every thumb: `"active"` on hover, keyboard focus and drag; `"always"` all the time. */
  showValue?: SliderShowValue;
};
/**
 * A slider: track, filled range and one thumb per value (a number for one thumb, an array for a range, a 0–100 range when no value
 * is given), with optional tick marks and value bubbles. The preset composed from `SliderRoot`, `SliderControl`, `SliderTrack`,
 * `SliderRange` and `SliderThumb`; name it with `aria-label`, `aria-labelledby` or `getAriaLabel`, which reach every thumb.
 */
declare function Slider({ className, defaultValue, value, min, max, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, getAriaLabel, getAriaValueText, marks, showValue, ...props }: SliderProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Slider, SliderControl, SliderRange as SliderIndicator, SliderRange, SliderLabel, SliderMarks, SliderRoot, SliderThumb, SliderThumbValue, SliderTrack, SliderValue, useSliderThumbAlignment, useSliderThumbIndex };