import { Oklch } from "../core/color.js";
import { DensityName } from "../core/scales.js";
import { ThemeMode } from "../dom/index.js";
import { ReactNode } from "react";
//#region src/ui/controls.d.ts
/** One segment of a {@link SegmentedControl}. */
export interface SegmentOption<T extends string> {
  /** The value the segment picks. */
  readonly value: T;
  /** What the segment shows: text or an icon. */
  readonly label: ReactNode;
  /** Accessible name when `label` is an icon. */
  readonly title?: string;
}
/** Which side of a segment its tooltip opens on. */
export type TooltipSide = "top" | "bottom" | "left" | "right";
export interface SegmentedControlProps<T extends string> {
  /** Controlled value; omit (and pass `defaultValue`) to let the control own it. */
  readonly value?: T;
  /** Starting value when uncontrolled; the first option when omitted. */
  readonly defaultValue?: T;
  /** Called when the user picks a segment, with its value. */
  readonly onChange?: (value: T) => void;
  /** The segments, in order. */
  readonly options: readonly SegmentOption<T>[];
  /** The group's accessible name. */
  readonly label: string;
  /** Classes for the track. */
  readonly className?: string;
  /** Classes for the track (`root`) and each segment (`item`). */
  readonly classNames?: {
    readonly root?: string;
    readonly item?: string;
  };
  /** The segment height and text size. @default "sm" */
  readonly size?: "xs" | "sm";
  /**
   * Always show each option's `title` in Kitora's `Tooltip` (hover and keyboard focus). Off, a title shows the app's way
   * (`UIDefaultsProvider iconButton.name`), and not at all on an option whose text is its title. An app on `"label"`
   * shows none either way. @default false
   */
  readonly tooltip?: boolean;
  /** The side a tooltip opens on. @default "top" */
  readonly tooltipSide?: TooltipSide;
}
/**
 * One choice of several drawn as segments: @kitora/ui's SegmentedControl (toggle semantics, on ToggleGroup): one
 * tab stop, arrow keys and Home/End move focus, Space/Enter picks. Always exactly one value: pressing the active
 * segment again does not clear it. Controlled or not.
 */
export declare function SegmentedControl<T extends string>({ value: valueProp, defaultValue, onChange: onChangeProp, options, label, className, classNames, size, tooltip, tooltipSide }: SegmentedControlProps<T>): import("react/jsx-runtime").JSX.Element;
/** `text`: the words Light / Dark / System. `icons`: a sun, a moon and a monitor, as tall as a header's icon buttons and avatar. */
export type ModeToggleDisplay = "text" | "icons";
export interface ModeToggleProps {
  /** The mode shown; the nearest ThemeProvider's when omitted. */
  readonly value?: ThemeMode;
  /** Called when the user picks a mode, with it; the nearest ThemeProvider's setter when omitted. */
  readonly onChange?: (mode: ThemeMode) => void;
  /** Classes for the control's track. */
  readonly className?: string;
  /** `text` (the words) or `icons` (sun, moon, monitor, 28px tall, each named by a tooltip). @default "text" */
  readonly display?: ModeToggleDisplay;
  /** What each segment shows (text or an icon); each keeps its English name as its accessible name. @default the words, or the icons with `display="icons"` */
  readonly labels?: Readonly<Record<ThemeMode, ReactNode>>;
  /** Name each segment with Kitora's `Tooltip` (hover and keyboard focus) whatever the app's `iconButton.name`, except `"label"`; off, the app's way. @default true when any label is not plain text (the icon form included), else false */
  readonly tooltip?: boolean;
  /** The side a tooltip opens on. @default "top" */
  readonly tooltipSide?: TooltipSide;
}
/**
 * Light / Dark / System. Reads and writes the nearest ThemeProvider unless `value` + `onChange` are given.
 * `display="icons"` is the compact top-bar form: a sun, a moon and a monitor, each named by Kitora's tooltip and
 * by its accessible name, as tall as the header's icon buttons and avatar.
 */
export declare function ModeToggle({ value, onChange, className, display, labels, tooltip, tooltipSide }: ModeToggleProps): import("react/jsx-runtime").JSX.Element;
/** Compact / Comfortable, same provider-or-props contract as {@link ModeToggle}. */
export declare function DensityToggle({ value, onChange, className }: {
  /** The density shown; the nearest ThemeProvider's when omitted. */
  readonly value?: DensityName;
  /** Called when the user picks a density, with it; the nearest ThemeProvider's setter when omitted. */
  readonly onChange?: (density: DensityName) => void;
  /** Classes for the control's track. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface ColorFieldProps {
  /** Controlled colour; omit (and pass `defaultValue`) to let the field own it. */
  readonly value?: Oklch;
  /** Starting colour when uncontrolled. @default `COLOR_FIELD_DEFAULT` */
  readonly defaultValue?: Oklch;
  /** Called when a colour is committed (picked, or typed then Enter or blur), with it. */
  readonly onChange?: (color: Oklch) => void;
  /** The accessible name of the picker and the text box. */
  readonly label: string;
  /** How the text box writes the colour back. @default "oklch" */
  readonly format?: "hex" | "oklch";
  /** Classes for the field's root. */
  readonly className?: string;
  /** Classes for the field's root, the swatch and the text box. */
  readonly classNames?: {
    readonly root?: string;
    readonly swatch?: string;
    readonly input?: string;
  };
  /** An id for the text box, so a label can point at it. */
  readonly id?: string;
}
/** A swatch that opens the native picker, plus a text box (hex, rgb(), oklch()); Enter or blur commits, bad text is flagged. */
export declare function ColorField({ value: valueProp, defaultValue, onChange: onChangeProp, label, format, className, classNames, id }: ColorFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion