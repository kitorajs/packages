import { Oklch } from "../core/color.js";
import { ColorScale } from "../core/scales.js";
import { ColorToken, ColorTokens } from "../core/theme.js";
import { ReactNode } from "react";
//#region src/ui/swatches.d.ts
/** Text that reads on a swatch: white or black, whichever contrasts more. */
export declare function labelOn(color: Oklch): string;
export interface ScaleSwatchesProps {
  /** The ramp to show, one colour per step. */
  readonly scale: ColorScale;
  /** The ramp's name, used in its accessible label and each swatch's title (`brand-500`). @default "brand" */
  readonly name?: string;
  /** Classes for the list root. */
  readonly className?: string;
  /** Classes for each swatch's parts: the colour block, the step name and the hex value. */
  readonly classNames?: {
    readonly swatch?: string;
    readonly step?: string;
    readonly value?: string;
  };
  /** Which steps to mark (e.g. the step the brand landed on). @default [] */
  readonly marked?: readonly number[];
}
/** An 11-step ramp as a row of swatches with step names, hex values and a white/black contrast hint. */
export declare function ScaleSwatches({ scale, name, className, classNames, marked }: ScaleSwatchesProps): import("react/jsx-runtime").JSX.Element;
/** One labelled colour chip with its OKLCH text. */
export declare function Swatch({ color, label, className }: {
  /** The colour to show. */
  readonly color: Oklch;
  /** The name shown above the colour's OKLCH text. */
  readonly label: string;
  /** Classes for the chip's root. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface TokenGridProps {
  /** The scheme's colour tokens to show. */
  readonly tokens: ColorTokens;
  /**
   * Which tokens to show, in order; every colour token ({@link COLOR_TOKENS}) unless given.
   * @default ["background", "foreground", "card", "card-foreground", "popover", "popover-foreground", "primary", "primary-foreground", "secondary", "secondary-foreground", "muted", "muted-foreground", "accent", "accent-foreground", "destructive", "destructive-foreground", "border", "border-strong", "input", "ring", "surface-1", "surface-2", "surface-3", "sidebar", "sidebar-foreground", "sidebar-primary", "sidebar-primary-foreground", "sidebar-accent", "sidebar-accent-foreground", "sidebar-border", "sidebar-ring"]
   */
  readonly only?: readonly ColorToken[];
  /** Classes for the grid root. */
  readonly className?: string;
  /** Draws one token; default a {@link Swatch} labelled `--<token>`. */
  readonly renderToken?: (token: ColorToken, color: Oklch) => ReactNode;
}
/** Every colour token of one scheme as a grid of swatches. */
export declare function TokenGrid({ tokens, only, className, renderToken }: TokenGridProps): import("react/jsx-runtime").JSX.Element;
//#endregion