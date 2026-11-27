import { AnchoredAlign, AnchoredSideRequest, PlacementPadding } from "../../core/placement-geometry.js";
import { CollisionAvoidance } from "../../core/position.js";
import { AnchorTarget } from "../../dom/auto-update.js";
import { CollisionBoundary, PositionStrategy } from "../../dom/anchored-position.js";
import { PartProps } from "../componentProps.js";
import "../use-anchored.js";
import "./root.js";
import * as React from "react";
//#region src/react/popup/positioner.d.ts
export type PositionerAnchor = Element | AnchorTarget | React.RefObject<Element | null> | (() => Element | AnchorTarget | null) | null;
/** What `Positioner` takes beyond an element's own props; the same for every family. */
export interface PositionerOptions {
  /** What to place against instead of the trigger: an element, a virtual anchor (a point), a ref, or a function returning one. */
  anchor?: PositionerAnchor | undefined;
  /** `absolute` (default) follows the page while it scrolls; `fixed` places in the viewport. */
  positionMethod?: PositionStrategy | undefined;
  /** Which side of the anchor the popup sits on; `inline-start` / `inline-end` follow the text direction. */
  side?: AnchoredSideRequest | undefined;
  /** Alignment along that side. @default "center" */
  align?: AnchoredAlign | undefined;
  /** Gap between anchor and popup, px or a function of the placement. @default 0 */
  sideOffset?: number | ((data: {
    side: AnchoredSideRequest;
    align: AnchoredAlign;
    anchor: {
      width: number;
      height: number;
    };
    positioner: {
      width: number;
      height: number;
    };
  }) => number) | undefined;
  /** Shift along the anchor's edge. @default 0 */
  alignOffset?: number | ((data: {
    side: AnchoredSideRequest;
    align: AnchoredAlign;
    anchor: {
      width: number;
      height: number;
    };
    positioner: {
      width: number;
      height: number;
    };
  }) => number) | undefined;
  /** What the popup must stay inside. @default "clipping-ancestors" */
  collisionBoundary?: CollisionBoundary | undefined;
  /** Space kept from the boundary's edges. @default 5 */
  collisionPadding?: number | Partial<PlacementPadding> | undefined;
  /** Space kept between the arrow and the popup's corners. @default 5 */
  arrowPadding?: number | undefined;
  /** Keep the popup against its anchor's edge while the anchor scrolls away. @default false */
  sticky?: boolean | undefined;
  /** Do not follow the anchor after the first placement. @default false */
  disableAnchorTracking?: boolean | undefined;
  /** Flip, shift or neither, per axis. */
  collisionAvoidance?: CollisionAvoidance | undefined;
  /**
   * Flip lazily: once the popup is placed, the side it settled on is the side it starts from, so it flips back only when that side no
   * longer fits (a list that filters while open). Base UI applies this inside its Combobox positioner only; here every positioner takes it. @default false
   */
  lazyFlip?: boolean | undefined;
  /**
   * Keep `--transform-origin` right while the popup resizes or morphs: a popup on the `left` or `top` side is written from its far edge
   * (`right` / `bottom`), so a size transition grows toward the anchor. Only a popup with a CSS transition is affected. Base UI turns this on
   * when the popup has a `Viewport` part; here every positioner takes it. @default false
   */
  adaptiveOrigin?: boolean | undefined;
}
export interface PositionerState {
  /** Whether the popup is open. */
  open: boolean;
  /** The side of the anchor the popup sits on (`data-side`). */
  side: AnchoredSideRequest;
  /** The popup's alignment along that side (`data-align`). */
  align: AnchoredAlign;
  /** Whether the anchor is scrolled out of view (`data-anchor-hidden`). */
  anchorHidden: boolean;
  /** Why animations should be skipped now (`data-instant`), or `undefined`. */
  instant: string | undefined;
}
export type PositionerProps = PartProps<"div", PositionerState> & PositionerOptions;
//#endregion