import { ButtonProps } from "./button.js";
import { IconName, IconNameDisplay, IconNameProps } from "./icon-name.js";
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
   * `undefined` (default): the app's choice, `UIDefaultsProvider iconButton.name` (unset: the native `title` shows
   * `label`). `true`: a styled tooltip showing `label`. A node: a styled tooltip showing that node (for example the
   * label plus a key cap). `false`: no tooltip and no `title`.
   */
  readonly tooltip?: React.ReactNode;
  /** Tooltip side when a styled tooltip is drawn. @default "top" */
  readonly tooltipSide?: 'top' | 'bottom' | 'left' | 'right';
}
/** How an icon-only control shows its name on hover: the browser's `title`, Kitora's `Tooltip`, or not at all. */
/** App-wide defaults for icon-only controls (`UIDefaultsProvider iconButton`). */
export interface IconButtonDefaults {
  /** How an icon-only control shows its name on hover when its own `tooltip` is unset. @default "title" */
  readonly name?: IconNameDisplay;
  /** The tooltip's side when the name shows in Kitora's tooltip. @default "top" */
  readonly tooltipSide?: 'top' | 'bottom' | 'left' | 'right';
}
/** An icon-only `Button` (ghost by default) with a required accessible name, an optional pressed state that makes it a toggle, and a native title or a styled tooltip. */
export declare function IconButton({ label, pressed, defaultPressed, onPressedChange, size, variant, tooltip: tooltipProp, tooltipSide: tooltipSideProp, type, disabled, focusableWhenDisabled, className, children, ...rest }: IconButtonProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { IconName, type IconNameDisplay, type IconNameProps };