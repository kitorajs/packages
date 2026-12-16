import * as React from "react";
//#region src/icon-name.d.ts
/** How an icon-only control shows its name on hover. */
export type IconNameDisplay = "title" | "tooltip" | "none";
type Side = "top" | "bottom" | "left" | "right";
export interface IconNameProps {
  /** The control's name (or a short hint), shown on hover; empty shows nothing. */
  readonly label: React.ReactNode;
  /** The tooltip's side. @default the provider's `tooltipSide`, else "top" */
  readonly side?: Side;
  /** Overrides the provider for this control. */
  readonly display?: IconNameDisplay;
  /** The label is a hint about a control with its own visible text (a status button, a renamable label), never its name. @default false */
  readonly hint?: boolean;
  /** The control: one element that accepts `title` and a ref. Without an `aria-label` of its own, a string `label` becomes it. */
  readonly children: React.ReactElement;
}
/**
 * Shows an icon-only control's name the app's way (`UIDefaultsProvider iconButton.name`): the browser's `title` (the
 * default), Kitora's `Tooltip` on hover and keyboard focus, or nothing. For a kit's own icon button that is not an
 * `IconButton`; the child keeps its own `aria-label`.
 */
export declare function IconName({ label, side, display, hint, children, ...passed }: IconNameProps & Record<string, unknown>): React.ReactElement;
//#endregion
export {};