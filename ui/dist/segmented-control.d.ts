import * as React from "react";
//#region src/segmented-control.d.ts
/** Segment height and text size. */
export type SegmentedControlSize = "xs" | "sm" | "default";
/** `toggle` = toggle buttons with `aria-pressed` (focus moves, Space/Enter picks); `radio` = a radio group (selection follows focus). */
export type SegmentedControlSemantics = "toggle" | "radio";
/** One segment of the `options` shorthand. */
export interface SegmentedControlOption<V extends string = string> {
  readonly value: V;
  readonly label: React.ReactNode;
  /** The accessible name when `label` is an icon, shown on hover and focus the app's way (`UIDefaultsProvider iconButton.name`); not shown when it repeats a text `label`. */
  readonly title?: string;
  readonly disabled?: boolean;
}
export interface SegmentedControlProps<V extends string = string> extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange" | "children" | "dir"> {
  /** The chosen value (controlled). */
  readonly value?: V;
  /** The value chosen at first (uncontrolled); falls back to the first segment. */
  readonly defaultValue?: V;
  /** Called with the newly chosen value; never with "nothing". */
  readonly onValueChange?: (value: V) => void;
  /** How the segments are announced and driven: `toggle` buttons (focus moves, Space / Enter picks) or a `radio` group (selection follows focus). @default "toggle" */
  readonly semantics?: SegmentedControlSemantics;
  /** The segment height and text size. @default "default" */
  readonly size?: SegmentedControlSize;
  /** Whether every segment is disabled. @default false */
  readonly disabled?: boolean;
  /** Draw the raised face as one element that slides to the chosen segment. @default false */
  readonly indicator?: boolean;
  /** Shorthand for children: one segment per option. */
  readonly options?: readonly SegmentedControlOption<V>[];
  /** Extra classes per part. */
  readonly classNames?: {
    readonly root?: string;
    readonly item?: string;
    readonly indicator?: string;
  };
  /** `SegmentedControlItem`s, instead of `options`. */
  readonly children?: React.ReactNode;
  /** A ref to the track element. */
  readonly ref?: React.Ref<HTMLDivElement>;
}
export interface SegmentedControlItemProps<V extends string = string> extends Omit<React.HTMLAttributes<HTMLElement>, "defaultValue" | "onChange"> {
  /** The value this segment picks. */
  readonly value: V;
  /** Whether this segment is disabled. */
  readonly disabled?: boolean;
  /** A ref to the segment's button. */
  readonly ref?: React.Ref<HTMLButtonElement>;
}
/**
 * One choice of a few as segments in a muted track, the chosen one raised; there is always exactly one value. Built on ui's
 * `ToggleGroup` (`semantics="toggle"`) or the primitives' `RadioGroup` (`semantics="radio"`), drawn the same either way.
 */
declare function SegmentedControl<V extends string = string>({ value: valueProp, defaultValue, onValueChange, semantics, size, disabled, indicator, options, className, classNames, children, ref, ...props }: SegmentedControlProps<V>): import("react/jsx-runtime").JSX.Element;
/**
 * One segment of a `SegmentedControl`: a toggle button or a radio, by the control's `semantics`. It can be another
 * part's render target (`<TooltipTrigger render={<SegmentedControlItem … />} />` to name an icon segment with
 * Kitora's Tooltip): its slot and value are written after the props it is given, so a trigger's own `data-slot`
 * never replaces them (the indicator and the first-value lookup find segments by them).
 */
declare function SegmentedControlItem<V extends string = string>({ value, disabled, className, children, ...props }: SegmentedControlItemProps<V>): import("react/jsx-runtime").JSX.Element;
//#endregion
export { SegmentedControl, SegmentedControlItem };