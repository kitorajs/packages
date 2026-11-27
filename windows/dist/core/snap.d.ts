import { MAXIMIZE_TARGET } from "./vocabulary.js";
import { Point, Rect } from "./geometry.js";
//#region src/core/snap.d.ts
/** A rect as fractions (0–1) of the work area. */
export interface FractionRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}
/** One snap zone. `id` is what `snap(id, zone)` and saved layouts name. */
export interface SnapZone {
  readonly id: string;
  readonly rect: FractionRect;
}
/** The built-in zones: halves, quarters, thirds and two-thirds (W32, W33, W35). */
export declare const DEFAULT_SNAP_ZONES: readonly SnapZone[];
/** A snap layout: zones shown together in the snap layouts menu (W36). */
export interface SnapLayout {
  readonly id: string;
  readonly zones: readonly string[];
}
/** The Windows 11 menu's layouts, as data over `DEFAULT_SNAP_ZONES`. */
export declare const DEFAULT_SNAP_LAYOUTS: readonly SnapLayout[];
/** Where each edge and corner of the work area sends a drag: a zone id, `"maximize"`, or null for nothing. */
export interface EdgeTargets {
  readonly left: string | null;
  readonly right: string | null;
  readonly top: string | null;
  readonly bottom: string | null;
  readonly topLeft: string | null;
  readonly topRight: string | null;
  readonly bottomLeft: string | null;
  readonly bottomRight: string | null;
}
/** The OS mapping: sides to halves, corners to quarters, the top edge maximises, the bottom edge does nothing. */
export declare const DEFAULT_EDGE_TARGETS: EdgeTargets;
/** Snapping options (W43). */
export interface SnapOptions {
  /** How close (px) the pointer must be to an edge of the work area; beyond it, it counts too. */
  readonly edge: number;
  /** How far (px) from a corner along an edge the corner (quarter) wins over the side (half). */
  readonly corner: number;
  /** Magnetic edge distance (px) for W29/W30; 0 turns magnetism off. */
  readonly magnet: number;
  readonly zones: readonly SnapZone[];
  readonly targets: EdgeTargets;
}
/** Defaults close to Windows 11: a pointer touching the edge, a generous corner, a light magnet. */
export declare const DEFAULT_SNAP_OPTIONS: SnapOptions;
/** What a drag would do on release. */
export type SnapTarget = {
  readonly kind: "zone";
  readonly zone: string;
} | {
  readonly kind: typeof MAXIMIZE_TARGET;
};
/** The zone named `id`, or null. */
export declare function findZone(zones: readonly SnapZone[], id: string): SnapZone | null;
/** A zone's rect in pixels inside `area`, rounded so neighbouring zones share an edge exactly. */
export declare function zoneRect(zone: SnapZone, area: Rect): Rect;
/**
 * The snap target for a drag whose pointer is at `pointer` (W32–W34). Near a
 * side, the corner bands decide between the half and the quarter (W33 wins
 * inside `corner` px of a corner); a pointer past the edge (outside the area)
 * counts as on it. A target naming a zone missing from `zones` is no target.
 */
export declare function resolveSnapTarget(pointer: Point, area: Rect, options: SnapOptions): SnapTarget | null;
//#endregion