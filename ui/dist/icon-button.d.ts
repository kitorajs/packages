import { ButtonProps } from "./button.js";
import { IconNameShownContext } from "./icon-name-context.js";
import { IconName, IconNameDisplay, IconNameDisplayNone, IconNameProps, IconNameSide, isLabelOnly, useNameTooltip } from "./icon-name.js";
import * as React from "react";
//#region src/icon-button.d.ts
/** The icon sizes, mapped onto `Button`'s icon sizes: xs 24px, sm 28px, default 32px, lg 36px. */
declare const ICON_SIZE: {
  readonly xs: "icon-xs";
  readonly sm: "icon-sm";
  readonly default: "icon";
  readonly lg: "icon-lg";
};
/** An icon button's square size: `xs` 24px, `sm` 28px, `default` 32px, `lg` 36px. */
export type IconButtonSize = keyof typeof ICON_SIZE;
export interface IconButtonProps extends Omit<ButtonProps, 'size' | 'aria-label' | 'asChild' | 'loadingText'> {
  /** Accessible name. Also the tooltip text unless `tooltip` says otherwise. Required: an icon has no text. */
  readonly label: string;
  /**
   * Pressed state (controlled). Any of `pressed`, `defaultPressed`, `onPressedChange` makes this a real
   * toggle: `aria-pressed`, `data-pressed` and the pressed fill. Leave all three undefined for a plain action.
   */
  readonly pressed?: boolean;
  /** Initial pressed state of an uncontrolled toggle. */
  readonly defaultPressed?: boolean;
  /** Called with the next pressed state when the toggle is pressed on or off. */
  readonly onPressedChange?: (pressed: boolean) => void;
  /** 24 / 28 / 32 / 36px square; the default `sm` (28px) is the compact toolbar size. @default "sm" */
  readonly size?: IconButtonSize;
  /**
   * `undefined` (default): the app's choice, `UIDefaultsProvider iconButton.name` (unset: Kitora's tooltip shows
   * `label`; inside a `Tooltip` of the app's, nothing). `true`: a styled tooltip showing `label`. A node: a styled
   * tooltip showing that node (for example the label plus a key cap). `false`: no tooltip and no `title`. An app on
   * `name: "label"` gets no tooltip from this either, unless this use sets `display`.
   */
  readonly tooltip?: React.ReactNode;
  /** Tooltip side when a styled tooltip is drawn. @default "top" */
  readonly tooltipSide?: 'top' | 'bottom' | 'left' | 'right';
  /**
   * How this button shows its name: `"tooltip"` (Kitora's), `"title"` (the browser's) or `"label"` (nothing visible,
   * the accessible label only). @default the app's `UIDefaultsProvider iconButton.name`, else "tooltip"
   */
  readonly display?: IconNameDisplay;
}
/** App-wide defaults for icon-only controls (`UIDefaultsProvider iconButton`). */
export interface IconButtonDefaults {
  /**
   * How every icon-only control in the library shows its name: `"tooltip"` (Kitora's), `"title"` (the browser's) or
   * `"label"` (nothing visible: no tooltip and no `title` anywhere, a kit's own hints included). `"none"` is deprecated
   * (it still works: no name of the library's own, but a given `tooltip` shows); use `"label"`. @default "tooltip"
   */
  readonly name?: IconNameDisplay;
  /** The tooltip's side when the name shows in Kitora's tooltip. @default "top" */
  readonly tooltipSide?: 'top' | 'bottom' | 'left' | 'right';
}
/** An icon-only `Button` (ghost by default) with a required accessible name, an optional pressed state that makes it a toggle, and its name in Kitora's tooltip (or a native title). */
export declare function IconButton({ label, pressed, defaultPressed, onPressedChange, size, variant, tooltip: tooltipProp, tooltipSide: tooltipSideProp, display, type, disabled, focusableWhenDisabled, className, children, ...rest }: IconButtonProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { IconName, type IconNameDisplay, type IconNameDisplayNone, type IconNameProps, IconNameShownContext, type IconNameSide, isLabelOnly, useNameTooltip };