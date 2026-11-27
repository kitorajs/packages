import { SnapLayout, SnapZone } from "../core/snap.js";
import { ReactNode } from "react";
//#region src/ui/snap-flyout.d.ts
/** How long the pointer rests on the button before the panel opens, and how long it may leave before it closes. */
export declare const FLYOUT_OPEN_DELAY_MS = 450;
/** How long the pointer may leave the button and panel before the panel closes, in ms. */
export declare const FLYOUT_CLOSE_DELAY_MS = 250;
/** The macOS tile menu's layouts: halves, top and bottom, quarters, thirds. */
export declare const MAC_SNAP_LAYOUTS: readonly SnapLayout[];
/** Flyout variants: where the panel sits and how it is laid out. */
export declare const FLYOUT_VARIANTS: readonly ["windows", "mac"];
/** A flyout variant, one of `FLYOUT_VARIANTS`. */
export type FlyoutVariant = (typeof FLYOUT_VARIANTS)[number];
export interface SnapLayoutsPanelProps {
  /**
   * The layouts to draw, each a row of zone ids; the core's `DEFAULT_SNAP_LAYOUTS` (Windows 11's six).
   * @default [{ id: "halves", zones: ["left", "right"] }, { id: "two-thirds-left", zones: ["left-two-thirds", "right-third"] }, { id: "two-thirds-right", zones: ["left-third", "right-two-thirds"] }, { id: "thirds", zones: ["left-third", "center-third", "right-third"] }, { id: "half-and-quarters", zones: ["left", "top-right", "bottom-right"] }, { id: "quarters", zones: ["top-left", "top-right", "bottom-left", "bottom-right"] }]
   */
  readonly layouts?: readonly SnapLayout[];
  /**
   * The zones the layouts' ids resolve to, as fractions of the work area; the core's `DEFAULT_SNAP_ZONES`.
   * @default [{ id: "left", rect: { x: 0, y: 0, width: HALF, height: 1 } }, { id: "right", rect: { x: HALF, y: 0, width: HALF, height: 1 } }, { id: "top", rect: { x: 0, y: 0, width: 1, height: HALF } }, { id: "bottom", rect: { x: 0, y: HALF, width: 1, height: HALF } }, { id: "top-left", rect: { x: 0, y: 0, width: HALF, height: HALF } }, { id: "top-right", rect: { x: HALF, y: 0, width: HALF, height: HALF } }, { id: "bottom-left", rect: { x: 0, y: HALF, width: HALF, height: HALF } }, { id: "bottom-right", rect: { x: HALF, y: HALF, width: HALF, height: HALF } }, { id: "left-third", rect: { x: 0, y: 0, width: THIRD, height: 1 } }, { id: "center-third", rect: { x: THIRD, y: 0, width: THIRD, height: 1 } }, { id: "right-third", rect: { x: TWO_THIRDS, y: 0, width: THIRD, height: 1 } }, { id: "left-two-thirds", rect: { x: 0, y: 0, width: TWO_THIRDS, height: 1 } }, { id: "right-two-thirds", rect: { x: THIRD, y: 0, width: TWO_THIRDS, height: 1 } }]
   */
  readonly zones?: readonly SnapZone[];
  /**
   * Look and placement of the panel: Windows 11's layout grid or the macOS tile menu.
   * @default "windows"
   */
  readonly variant?: FlyoutVariant;
  /** A zone was chosen. */
  readonly onPick: (zone: string) => void;
  /** Accessible name of the panel's group. */
  readonly label: string;
  /** Gives the accessible name of each zone button, from its zone id. */
  readonly zoneLabel: (zone: string) => string;
}
/** The panel alone (W36): every layout drawn to scale, each zone a button. Usable outside a window too (a toolbar, the gallery). */
export declare function SnapLayoutsPanel({ layouts, zones, variant, onPick, label, zoneLabel }: SnapLayoutsPanelProps): import("react/jsx-runtime").JSX.Element;
export interface SnapMaximizeButtonProps {
  /** Which flyout the button opens: Windows 11's layout grid or the macOS tile menu. */
  readonly variant: FlyoutVariant;
  /** The layouts the flyout offers; the variant's own set when not given. */
  readonly layouts?: readonly SnapLayout[];
  /** Class name for the button. */
  readonly className?: string;
  /** Shortcut text for the button's `aria-keyshortcuts`. */
  readonly keyshortcuts?: string;
  /** The button's content, usually the maximise icon. */
  readonly children: ReactNode;
}
/** A maximise button that opens the snap layouts flyout on hover or ArrowDown. */
export declare function SnapMaximizeButton({ variant, layouts, className, keyshortcuts, children }: SnapMaximizeButtonProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion