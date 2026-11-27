import { ThumbCollisionBehavior } from "../core/slider.js";
import { Orientation, PartProps } from "./componentProps.js";
import { FieldRootState } from "./field/context.js";
import { ChangeEventDetails, GenericEventDetails } from "./eventDetails.js";
import * as React from "react";
//#region src/react/slider.d.ts
type SliderChangeReason = "input-change" | "track-press" | "drag" | "keyboard" | "none";
type SliderChangeDetails = ChangeEventDetails<SliderChangeReason> & {
  activeThumbIndex: number;
};
type SliderCommitDetails = GenericEventDetails<SliderChangeReason>;
/** The state every slider part exposes to `className`, `style` and `render`. */
export interface SliderRootState extends FieldRootState {
  activeThumbIndex: number;
  disabled: boolean;
  dragging: boolean;
  max: number;
  min: number;
  minStepsBetweenValues: number;
  orientation: Orientation;
  step: number;
  values: readonly number[];
}
export interface SliderRootProps<Value extends number | readonly number[] = number | readonly number[]> extends PartProps<"div", SliderRootState> {
  /** The controlled value: a number for one thumb, an array for a range. */
  value?: Value | undefined;
  /** The value to start with. @default min */
  defaultValue?: Value | undefined;
  /** Whether the slider ignores user interaction. @default false */
  disabled?: boolean | undefined;
  /** `Intl.NumberFormat` options for the value text and `Slider.Value`. */
  format?: Intl.NumberFormatOptions | undefined;
  /** The locale `Intl.NumberFormat` formats the value with; the runtime's when omitted. */
  locale?: Intl.LocalesArgument | undefined;
  /** The largest value. @default 100 */
  max?: number | undefined;
  /** The smallest value. @default 0 */
  min?: number | undefined;
  /** Fewest steps a range keeps between thumbs. @default 0 */
  minStepsBetweenValues?: number | undefined;
  /** The form field name the thumbs' inputs submit under (a Field's `name` wins). */
  name?: string | undefined;
  /** The id of the `<form>` the thumbs' inputs belong to, when the slider sits outside it. */
  form?: string | undefined;
  /** Which way the slider runs; vertical puts `min` at the bottom. @default "horizontal" */
  orientation?: Orientation | undefined;
  /** The amount an arrow key moves the value, and the grid a drag snaps to. @default 1 */
  step?: number | undefined;
  /** What PageUp, PageDown and Shift+arrow move by. @default 10 */
  largeStep?: number | undefined;
  /** `edge` keeps each thumb inside the control at both ends; `center` lets its centre reach the end. @default "center" */
  thumbAlignment?: "center" | "edge" | "edge-client-only" | undefined;
  /** What a dragged thumb does when it meets its neighbour. @default "push" */
  thumbCollisionBehavior?: ThumbCollisionBehavior | undefined;
  /** Called while the value changes (a drag, a track press, a key, an input), with the new value and the change details (`details.cancel()` vetoes). */
  onValueChange?: ((value: Value extends number ? number : Value, details: SliderChangeDetails) => void) | undefined;
  /** Called when a drag ends, a key is pressed or an input changes, with the value that was last set. */
  onValueCommitted?: ((value: Value extends number ? number : Value, details: SliderCommitDetails) => void) | undefined;
}
/** The slider: owns the value and shares it with the control, thumbs and indicator. */
export declare const SliderRoot: {
  <Value extends number | readonly number[]>(props: SliderRootProps<Value> & {
    ref?: React.Ref<HTMLDivElement> | undefined;
  }): React.JSX.Element;
  displayName?: string;
};
export declare namespace SliderRoot {
  type State = SliderRootState;
  type Props<Value extends number | readonly number[] = number | readonly number[]> = SliderRootProps<Value>;
  type ChangeEventReason = SliderChangeReason;
  type ChangeEventDetails = SliderChangeDetails;
  type CommitEventReason = SliderChangeReason;
  type CommitEventDetails = SliderCommitDetails;
}
export interface SliderControlProps extends PartProps<"div", SliderRootState> {}
/** The pressable area: the track and the thumbs sit in it. */
export declare const SliderControl: React.ForwardRefExoticComponent<Omit<SliderControlProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export declare namespace SliderControl {
  type State = SliderRootState;
  type Props = SliderControlProps;
}
export interface SliderTrackProps extends PartProps<"div", SliderRootState> {}
/** The rail the indicator and thumbs are laid along. */
export declare const SliderTrack: React.ForwardRefExoticComponent<Omit<SliderTrackProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export declare namespace SliderTrack {
  type State = SliderRootState;
  type Props = SliderTrackProps;
}
export interface SliderIndicatorProps extends PartProps<"div", SliderRootState> {}
/** The filled part of the track: from the start to the thumb, or between the two thumbs of a range. */
export declare const SliderIndicator: React.ForwardRefExoticComponent<Omit<SliderIndicatorProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export declare namespace SliderIndicator {
  type State = SliderRootState;
  type Props = SliderIndicatorProps;
}
export interface SliderThumbProps extends Omit<PartProps<"div", SliderRootState>, "onBlur" | "onFocus"> {
  /** Whether this thumb ignores user interaction (the root's `disabled` also applies). @default false */
  disabled?: boolean | undefined;
  /** The accessible name of thumb `index`; wins over `aria-label`. */
  getAriaLabel?: ((index: number) => string) | null | undefined;
  /** The `aria-valuetext` of a thumb, from the formatted value, the value and the index. */
  getAriaValueText?: ((formattedValue: string, value: number, index: number) => string) | null | undefined;
  /** The thumb's index for a range; derived from document order when omitted. */
  index?: number | undefined;
  /** A ref to the thumb's native range input. */
  inputRef?: React.Ref<HTMLInputElement> | undefined;
  /** Called when the thumb's input loses focus. */
  onBlur?: React.FocusEventHandler<HTMLInputElement> | undefined;
  /** Called when the thumb's input takes focus. */
  onFocus?: React.FocusEventHandler<HTMLInputElement> | undefined;
  /** The `tabIndex` of the thumb's input. */
  tabIndex?: number | undefined;
}
/** One handle. Renders a native range input inside itself, which is the focus target and the form field. */
export declare const SliderThumb: React.ForwardRefExoticComponent<Omit<SliderThumbProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export declare namespace SliderThumb {
  type State = SliderRootState;
  type Props = SliderThumbProps;
}
export interface SliderValueProps extends Omit<PartProps<"output", SliderRootState>, "children"> {
  /** Render the formatted values yourself; the default is "a – b". */
  children?: null | ((formattedValues: readonly string[], values: readonly number[]) => React.ReactNode) | undefined;
}
/** The current value as text, in an `<output>` tied to the thumbs' inputs. Not announced while dragging (`aria-live="off"`). */
export declare const SliderValue: React.ForwardRefExoticComponent<Omit<SliderValueProps, "ref"> & React.RefAttributes<HTMLOutputElement>>;
export declare namespace SliderValue {
  type State = SliderRootState;
  type Props = SliderValueProps;
}
export interface SliderLabelProps extends Omit<PartProps<"div", SliderRootState>, "id"> {}
/** A visible name for the slider: labels the group and focuses the thumb when pressed (one thumb). */
export declare const SliderLabel: React.ForwardRefExoticComponent<Omit<SliderLabelProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export declare namespace SliderLabel {
  type State = SliderRootState;
  type Props = SliderLabelProps;
}
//#endregion
export {};