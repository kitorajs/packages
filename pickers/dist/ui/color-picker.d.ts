import { ColorFormat } from "../core/color.js";
import { ColorSampler } from "../core/adapters.js";
import "../core/index.js";
import { ColorOptions, ColorState } from "../react/use-color.js";
import "../react/index.js";
import { ColorSwatchOption } from "./color-swatches.js";
import { ReactNode } from "react";
import { PopoverAlign, PopoverSide } from "@kitora/overlay";
//#region src/ui/color-picker.d.ts
export interface EyeDropperButtonProps {
  /** Receives the picked colour as canonical hex. */
  readonly onPick: (hex: string) => void;
  /** Where the colour comes from; default the browser's EyeDropper (`browserEyeDropper`). */
  readonly sampler?: ColorSampler;
  /** Whether the button is disabled. */
  readonly disabled?: boolean;
  /** Extra classes for the button. */
  readonly className?: string;
  /** Button content; default an eyedropper icon. */
  readonly children?: ReactNode;
}
/** Samples a colour through a `ColorSampler`; renders nothing where the sampler is unsupported. */
export declare function EyeDropperButton({ onPick, sampler, disabled, className, children }: EyeDropperButtonProps): import("react/jsx-runtime").JSX.Element | null;
/** Every styled part of the colour panel, for `classNames`. */
export type ColorPickerPart = "root" | "area" | "hue" | "alpha" | "preview" | "inputs" | "swatches" | "sampler";
/** One extra class per part of the colour panel, merged after the part's own classes. */
export type ColorPickerClassNames = Partial<Readonly<Record<ColorPickerPart, string>>>;
interface ColorPickerContextValue {
  readonly color: ColorState;
  readonly disabled: boolean;
  readonly classNames: ColorPickerClassNames;
}
/** The colour state from the nearest `ColorPicker.Root`; throws outside one so a misplaced part fails loudly. */
export declare function useColorPickerContext(): ColorPickerContextValue;
/** Form binding, shared by the panel and the popover. */
export interface ColorPickerFormProps {
  /** Posts the colour with a surrounding `<form>` as canonical hex (`#rrggbb`, `#rrggbbaa` when not opaque); inside a `Field` the Field's `name` wins. */
  readonly name?: string;
  /** The `form` the value posts into (a picker outside the `<form>` element). */
  readonly form?: string;
  /** Accepted for parity with the other pickers; a colour picker always holds a colour, so it never refuses a submit. */
  readonly required?: boolean;
  /** Force the invalid look (a Field's error sets it too). */
  readonly invalid?: boolean;
  /** The control's id (the panel's group, the popover's trigger): a `<label htmlFor>` or a Field's label points at it. */
  readonly id?: string;
}
export interface ColorPickerRootProps extends ColorOptions, ColorPickerFormProps {
  /**
   * Whether every part is disabled (a surrounding Field's `disabled` also disables it).
   * @default false
   */
  readonly disabled?: boolean;
  /** Extra classes for the root group element. */
  readonly className?: string;
  /** One class per part (merged after the part's own classes). */
  readonly classNames?: ColorPickerClassNames;
  /** Accessible name of the group; a surrounding Field's label names it otherwise, else the catalog's "Colour picker". */
  readonly "aria-label"?: string;
  /** The parts (`ColorPicker.Area`, `Hue`, `Alpha`, `Preview`, `Inputs`, `Swatches`, `Sampler`) and any layout around them. */
  readonly children: ReactNode;
}
/**
 * Owns the colour (controlled or not, see `useColor`) and provides it to the parts. With `name` it posts the colour with
 * a form; inside a `Field` the Field's label names the group, its description and error describe it, and its `disabled`
 * and `invalid` reach the parts.
 */
declare function ColorPickerRoot({ disabled: disabledProp, className, classNames, children, "aria-label": ariaLabelProp, name, form, required, invalid, id, ...options }: ColorPickerRootProps): import("react/jsx-runtime").JSX.Element;
/** The saturation × value area. */
declare function ColorPickerArea({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The hue slider. */
declare function ColorPickerHue({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The opacity slider; renders nothing when the root has `alpha={false}`. */
declare function ColorPickerAlpha({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** A swatch of the current colour over a checkerboard. */
declare function ColorPickerPreview({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The typed inputs with a format switch. */
declare function ColorPickerInputs({ className, formats }: {
  readonly className?: string;
  readonly formats?: readonly ColorFormat[];
}): import("react/jsx-runtime").JSX.Element;
/** Preset swatches; renders nothing for an empty list. */
declare function ColorPickerSwatches({ className, swatches, columns }: {
  readonly className?: string;
  readonly swatches?: readonly (string | ColorSwatchOption)[];
  readonly columns?: number;
}): import("react/jsx-runtime").JSX.Element | null;
/** The sampler button (default the browser EyeDropper; pass any `ColorSampler`). */
declare function ColorPickerSampler({ className, sampler, children }: {
  readonly className?: string;
  readonly sampler?: ColorSampler;
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export interface ColorPickerProps extends ColorOptions, ColorPickerFormProps {
  /** Presets under the inputs: hex strings or `{ value, label }`. Default {@link DEFAULT_COLOR_SWATCHES}; `[]` hides them. */
  readonly swatches?: readonly (string | ColorSwatchOption)[];
  /** Swatches per row. Default 8. */
  readonly swatchColumns?: number;
  /** Formats the inputs offer. Default hex, rgb, hsl. */
  readonly formats?: readonly ColorFormat[];
  /** Offer the sampler (eyedropper) where supported. Default true. */
  readonly eyeDropper?: boolean;
  /** The sampler behind the eyedropper button; default the browser's EyeDropper. */
  readonly sampler?: ColorSampler;
  /** Whether every part is disabled (a surrounding Field's `disabled` also disables it). */
  readonly disabled?: boolean;
  /** Extra classes for the panel (the popover's content box in `ColorPickerPopover`). */
  readonly className?: string;
  /** One class per part (merged after the part's own classes). */
  readonly classNames?: ColorPickerClassNames;
}
/** The ready-made colour panel, composed only from the public parts: area, sampler, preview, sliders, inputs, swatches. */
declare function ColorPickerPreset({ swatches, swatchColumns, formats, eyeDropper, sampler, ...root }: ColorPickerProps): import("react/jsx-runtime").JSX.Element;
/** The inline colour panel (see file header), plus its parts for composing your own. */
export declare const ColorPicker: typeof ColorPickerPreset & {
  Root: typeof ColorPickerRoot;
  Area: typeof ColorPickerArea;
  Hue: typeof ColorPickerHue;
  Alpha: typeof ColorPickerAlpha;
  Preview: typeof ColorPickerPreview;
  Inputs: typeof ColorPickerInputs;
  Swatches: typeof ColorPickerSwatches;
  Sampler: typeof ColorPickerSampler;
};
export interface ColorPickerPopoverProps extends ColorPickerProps {
  /** Accessible name of the trigger and the popover, e.g. "Background colour". Default "Colour". */
  readonly label?: string;
  /**
   * Whether to show the hex next to the trigger's swatch.
   * @default true
   */
  readonly showValue?: boolean;
  /**
   * The side of the trigger the popover opens on.
   * @default "bottom"
   */
  readonly side?: PopoverSide;
  /**
   * How the popover lines up with the trigger along that side.
   * @default "start"
   */
  readonly align?: PopoverAlign;
  /** Extra classes for the trigger button. */
  readonly triggerClassName?: string;
}
/** A swatch button that opens {@link ColorPicker} in the overlay kit's Popover; changes apply live as you drag. */
export declare function ColorPickerPopover({ label: labelProp, showValue, side, align, triggerClassName, className, value: controlled, defaultValue, onChange, name, form, required, invalid, id, ...picker }: ColorPickerPopoverProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};