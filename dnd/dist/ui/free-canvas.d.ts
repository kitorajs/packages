import { Axis } from "../core/vocabulary.js";
import { Point } from "../core/geometry.js";
import { MoveOp } from "../core/moves.js";
import { DndProviderProps } from "../react/kit.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/free-canvas.d.ts
/** Distance in px within which `magnet` points pull the item's top-left corner (D82). */
export declare const MAGNET_RADIUS = 16;
/** `FreeCanvas` props. */
export interface FreeCanvasProps<T> {
  /** Controlled items. */
  readonly items?: readonly T[];
  /** Uncontrolled starting items. */
  readonly defaultItems?: readonly T[];
  /** The item's stable id. */
  readonly getId: (item: T) => string;
  /** The item's top-left corner in canvas units. */
  readonly getPosition: (item: T) => Point;
  /** The item moved to `position` (a new object; the canvas never mutates). */
  readonly setPosition: (item: T, position: Point) => T;
  /** Every drop's new item list and the MoveOp that carried it. */
  readonly onItemsChange?: (items: readonly T[], op: MoveOp) => void;
  /** Renders one item, with whether it is being dragged. */
  readonly renderItem: (item: T, state: {
    readonly isDragging: boolean;
  }) => ReactNode;
  /** Accessible name of the canvas. */
  readonly label: string;
  /** Canvas size in canvas units. */
  readonly width: number;
  /** Canvas height in canvas units. */
  readonly height: number;
  /** Snap step in canvas units (D81); 0 or absent = free. */
  readonly grid?: number;
  /** Keep moves on one axis (D79). */
  readonly lockAxis?: Axis;
  /** Points (canvas units) the item's top-left corner snaps to within {@link MAGNET_RADIUS} (D82). */
  readonly magnet?: readonly Point[];
  /** Visual scale of the surface (D87); default 1. */
  readonly zoom?: number;
  /** Extra classes for the canvas surface. */
  readonly className?: string;
  /** The escape hatch: any `DndProvider` option the props above do not name. */
  readonly providerProps?: Partial<Omit<DndProviderProps<unknown>, "children" | "onMove">>;
}
/** The free-positioning surface; see the file header. */
export declare function FreeCanvas<T>(props: FreeCanvasProps<T>): ReactNode;
//#endregion