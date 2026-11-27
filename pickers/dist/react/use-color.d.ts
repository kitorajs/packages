import { Hsva } from "../core/color.js";
import "../core/index.js";
//#region src/react/use-color.d.ts
/** What an empty or unparseable colour shows as. */
export declare const FALLBACK_HEX = "#000000";
/** HSV for a colour string, black when it does not parse. */
export declare function toHsva(value: string): Hsva;
/** Canonical hex of an HSV colour. */
export declare const hexOf: (hsva: Hsva) => string;
/** What `useColor` takes: the colour, controlled or not, and whether it has alpha. */
export interface ColorOptions {
  /** Controlled colour (hex, `rgb()` or `hsl()`); leave undefined for an uncontrolled picker. */
  readonly value?: string;
  /**
   * Initial colour when uncontrolled.
   * @default "#000000"
   */
  readonly defaultValue?: string;
  /** Receives canonical hex on every change. */
  readonly onChange?: (value: string) => void;
  /**
   * When false the colour is always opaque.
   * @default true
   */
  readonly alpha?: boolean;
}
/** What `useColor` returns: the working colour and its setters. */
export interface ColorState {
  /** The working colour in HSV (alpha forced to 1 when `alpha` is off). */
  readonly hsva: Hsva;
  /** Canonical hex of `hsva`. */
  readonly hex: string;
  /** Whether the colour may be translucent (the `alpha` option). */
  readonly alpha: boolean;
  /** Sets the colour from HSV (the area and sliders). */
  readonly setHsva: (next: Hsva) => void;
  /** Sets the colour from any colour string (swatches, an eyedropper); greys keep the current hue. */
  readonly setColor: (color: string) => void;
}
/** The headless colour picker state (see file header). */
export declare function useColor({ value: controlled, defaultValue, onChange, alpha }: ColorOptions): ColorState;
//#endregion