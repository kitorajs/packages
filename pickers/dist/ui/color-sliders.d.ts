import { Hsva } from "../core/color.js";
import "../core/index.js";
import { CSSProperties } from "react";
//#region src/ui/color-sliders.d.ts
/** A checkerboard behind translucent colours (alpha slider, swatches, previews). */
export declare const CHECKERBOARD_STYLE: CSSProperties;
export interface ColorAreaProps {
  /** The current colour; the area shows its saturation and brightness on the plane of its hue. */
  readonly value: Hsva;
  /** Called while dragging or on each key step, with the colour at the new saturation and brightness (hue and alpha kept). */
  readonly onChange: (value: Hsva) => void;
  /** Accessible name; default "Colour". */
  readonly label?: string;
  /** Whether the control ignores the pointer and the keys (the thumb leaves the tab order) and shows dimmed. */
  readonly disabled?: boolean;
  /** Extra classes for the root element. */
  readonly className?: string;
}
/**
 * The 2D saturation (inline axis) × brightness (block axis) area for the current hue. One focusable
 * thumb with `role="slider"`: Left/Right change saturation, Up/Down brightness, and its value text
 * names both, so a screen reader hears the whole position on every step.
 */
export declare function ColorArea({ value, onChange, label: labelProp, disabled, className }: ColorAreaProps): import("react/jsx-runtime").JSX.Element;
export interface HueSliderProps {
  /** The current colour; the slider shows and changes only its hue. */
  readonly value: Hsva;
  /** Called while dragging or on each key step, with the colour at the new hue. */
  readonly onChange: (value: Hsva) => void;
  /** Accessible name; default "Hue". */
  readonly label?: string;
  /** Whether the control ignores the pointer and the keys (the thumb leaves the tab order) and shows dimmed. */
  readonly disabled?: boolean;
  /** Extra classes for the root element. */
  readonly className?: string;
}
/** The hue rainbow, 0–360°; only `h` changes, so saturation and brightness stay where the area left them. */
export declare function HueSlider({ value, onChange, label: labelProp, disabled, className }: HueSliderProps): import("react/jsx-runtime").JSX.Element;
export interface AlphaSliderProps {
  /** The current colour; the slider shows and changes only its alpha. */
  readonly value: Hsva;
  /** Called while dragging or on each key step, with the colour at the new opacity. */
  readonly onChange: (value: Hsva) => void;
  /** Accessible name; default "Opacity". */
  readonly label?: string;
  /** Whether the control ignores the pointer and the keys (the thumb leaves the tab order) and shows dimmed. */
  readonly disabled?: boolean;
  /** Extra classes for the root element. */
  readonly className?: string;
}
/** Opacity 0–100% over a checkerboard, the track fading from transparent to the current colour. */
export declare function AlphaSlider({ value, onChange, label: labelProp, disabled, className }: AlphaSliderProps): import("react/jsx-runtime").JSX.Element;
//#endregion