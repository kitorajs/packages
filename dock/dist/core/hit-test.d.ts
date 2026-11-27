import { GroupZone, Side } from "./vocabulary.js";
//#region src/core/hit-test.d.ts
/** A group's rectangle in px, as `hitZone` measures it. */
export interface ZoneRect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}
/** A pointer position in px, in the same coordinates as `ZoneRect`. */
export interface ZonePoint {
  readonly x: number;
  readonly y: number;
}
/** Tunable zone sizes (DK40); every field has a default in `DEFAULT_ZONE_GEOMETRY`. */
export interface ZoneGeometry {
  /** Edge band as a fraction of the body's size along that axis. */
  readonly edgeFraction: number;
  /** Smallest edge band, px. */
  readonly edgeMinPx: number;
  /** Largest edge band, px. */
  readonly edgeMaxPx: number;
  /** Width of the dock's outer-edge bands that dock along the whole dock (DK32), px; 0 turns root drops off. */
  readonly rootEdgePx: number;
  /** Share of the target a split drop gives the new group (the preview's size). */
  readonly splitShare: number;
  /** Share of the whole dock a root-edge drop gives the new group. */
  readonly rootShare: number;
}
/** The defaults: a quarter of the body for each edge band, 24–120 px, 12 px root bands, half for a split, a quarter at the root. */
export declare const DEFAULT_ZONE_GEOMETRY: ZoneGeometry;
/** The band width along an axis of `size` px. Never more than half the size, so the centre never vanishes entirely. Exported for the devtools' zone overlay (DK127). */
export declare function edgeBand(size: number, g: ZoneGeometry): number;
/**
 * The zone of `rect` (a group body) under `point`, or null when the point is
 * outside it. `allowEdges: false` (a locked layout, or a group that refuses
 * splits) reports `center` everywhere inside.
 */
export declare function hitZone(rect: ZoneRect, point: ZonePoint, geometry?: ZoneGeometry, allowEdges?: boolean): GroupZone | null;
/** The dock edge whose root band holds `point` (DK32), or null. Corners go to the nearer edge. */
export declare function rootZone(dock: ZoneRect, point: ZonePoint, geometry?: ZoneGeometry): Side | null;
/** The part of `rect` a drop on `zone` would occupy: the whole rect for the centre, `share` of it along the side otherwise (DK33). */
export declare function previewRect(rect: ZoneRect, zone: GroupZone, share: number): ZoneRect;
//#endregion