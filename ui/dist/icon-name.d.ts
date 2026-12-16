import { IconNameShownContext } from "./icon-name-context.js";
import * as React from "react";
//#region src/icon-name.d.ts
/**
 * The earlier, looser way to show no name: no name of the library's own, but a `tooltip` a control is given still shows.
 * It keeps working as before.
 * @deprecated Use `"label"`: nothing visible anywhere (no tooltip and no `title`, a kit's own tooltip hints included).
 */
export type IconNameDisplayNone = "none";
/**
 * How an icon-only control shows its name: `"tooltip"` Kitora's tooltip on pointer rest and keyboard focus (the library
 * default), `"title"` the browser's `title`, `"label"` nothing visible (the accessible label only: no tooltip and no
 * `title` anywhere, a kit's own tooltip hints included). `"none"` is deprecated ({@link IconNameDisplayNone}): it still
 * works as before (no name of the library's own, but a `tooltip` a control is given still shows); use `"label"`.
 */
export type IconNameDisplay = "tooltip" | "title" | "label" | IconNameDisplayNone;
/** Whether a display shows no name of the library's own (`"label"` or `"none"`). */
export declare function isLabelOnly(display: IconNameDisplay | undefined): boolean;
/** The side of the control the name shows on. */
export type IconNameSide = "top" | "bottom" | "left" | "right";
type Side = IconNameSide;
export interface IconNameProps {
  /** The control's name (or a short hint), shown on hover; empty shows nothing. */
  readonly label: React.ReactNode;
  /** The tooltip's side. @default the provider's `tooltipSide`, else "top" */
  readonly side?: Side;
  /** Overrides the provider for this control. @default the provider's `name`, else "tooltip" */
  readonly display?: IconNameDisplay;
  /** The label is a hint about a control with its own visible text (a status button, a renamable label), never its name. @default false */
  readonly hint?: boolean;
  /** The control: one element that accepts `title` and a ref. Without an `aria-label` of its own, a string `label` becomes it. */
  readonly children: React.ReactElement;
}
/** The display an icon name uses when nothing chooses one. */
export declare const DEFAULT_ICON_NAME_DISPLAY: IconNameDisplay;
/**
 * A name in Kitora's tooltip for one control: the attribute to put on it, and the tooltip to render beside it (null
 * until the pointer rests on the control or it gets keyboard focus). `enabled` false registers nothing. For a kit part
 * that draws its own icon control (`IconName` and `IconButton` are built on it).
 */
export declare function useNameTooltip(label: React.ReactNode, side: Side, enabled?: boolean): {
  readonly attributes: Record<string, string> | null;
  readonly tooltip: React.ReactNode;
};
/**
 * Shows an icon-only control's name the app's way (`UIDefaultsProvider iconButton.name`): Kitora's `Tooltip` on hover
 * and keyboard focus (the default, loaded on first use), the browser's `title`, or nothing visible (`"label"`). For a kit's own icon button
 * that is not an `IconButton`; the child keeps its own `aria-label`.
 */
export declare function IconName({ label, side, display, hint, children, ...passed }: IconNameProps & Record<string, unknown>): React.ReactElement;
//#endregion
export { IconNameShownContext };