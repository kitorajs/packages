import { Axis, Direction, DropPosition } from "../core/vocabulary.js";
import { ReactNode } from "react";
//#region src/ui/drop-indicator.d.ts
/** `DropIndicator` props. */
export interface DropIndicatorProps {
  /** Where a drop would land on the item; null or undefined = not hit, nothing drawn. */
  readonly position: DropPosition | null | undefined;
  /**
   * The list's axis: `y` draws horizontal lines on the top / bottom edge, `x` vertical ones on the side edges.
   * @default "y"
   */
  readonly axis?: Axis;
  /**
   * Mirrors the side edges for `x` lists under RTL.
   * @default "ltr"
   */
  readonly direction?: Direction;
  /**
   * Gap between items, in px: the line is centred in it rather than on the item's border.
   * @default 0
   */
  readonly gap?: number;
  /** Extra classes for the line or ring. */
  readonly className?: string;
}
/** Line thickness, px. */
export declare const DROP_LINE_PX = 2;
/** A drop line or combine ring for one item; see the file header. */
export declare function DropIndicator({ position, axis, direction, gap, className }: DropIndicatorProps): ReactNode;
//#endregion