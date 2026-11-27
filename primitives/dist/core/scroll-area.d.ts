//#region src/core/scroll-area.d.ts
/** The shortest a thumb gets, in px, however long the content. */
export declare const MIN_THUMB_SIZE = 16;
/** How long after the last scroll movement the area still counts as scrolling, in ms. */
export declare const SCROLL_TIMEOUT = 500;
/** How far past the start edge a scroll may go: content size less viewport size, never negative. */
export declare function maxScrollOffset(contentSize: number, viewportSize: number): number;
/** Distance in px within which an offset counts as "at" an edge (sub-pixel scroll positions). */
export declare const SCROLL_EDGE_TOLERANCE = 1;
/** `value` clamped to `[0, max]` and snapped to 0 or `max` when within {@link SCROLL_EDGE_TOLERANCE} of it. */
export declare function normalizeScrollOffset(value: number, max: number): number;
/** One axis of a scroll area, as measured. */
export interface AxisMetrics {
  /** Visible length of the viewport (`clientHeight` / `clientWidth`). */
  readonly viewport: number;
  /** Length of all content (`scrollHeight` / `scrollWidth`). */
  readonly content: number;
  /** Raw scroll position (`scrollTop` / `scrollLeft`; negative for RTL horizontal in browsers that do). */
  readonly offset: number;
  /** Length of the scrollbar element (`offsetHeight` / `offsetWidth`), or `undefined` when none is rendered. */
  readonly track: number | undefined;
  /** The scrollbar's padding along the axis, both sides summed. */
  readonly trackPadding: number;
  /** The thumb's margin along the axis, both sides summed. */
  readonly thumbMargin: number;
  /** Length of the corner when it has not been sized yet (it eats into the scrollbar), else 0. */
  readonly cornerOffset: number;
}
/** True when content fits the viewport, so this axis needs no scrollbar. */
export declare function isAxisHidden(viewport: number, content: number): boolean;
/** The thumb's length in px: the viewport/content ratio of the room the track gives it, never under {@link MIN_THUMB_SIZE}. */
export declare function thumbLength({ viewport, content, track, trackPadding, thumbMargin, cornerOffset }: AxisMetrics, hidden: boolean): number;
/** How far the thumb can travel along its track, px. */
export declare function maxThumbTravel(track: number, thumb: number, trackPadding: number, thumbMargin: number): number;
/** The thumb's translation in px for a scroll `offset`: proportional to progress through the scroll range, kept inside its track (Safari rubber-bands `scrollTop` past the ends). Negative under RTL horizontal. */
export declare function thumbTranslation(offset: number, scrollRange: number, maxTravel: number, rtl: boolean): number;
/** The scroll position after the thumb was dragged `delta` px from where a drag began at `startOffset`. */
export declare function scrollOffsetFromThumbDrag(startOffset: number, delta: number, maxTravel: number, content: number, viewport: number): number;
/** What a press on the track (not the thumb) asks for. */
export interface TrackPressInput {
  /** Pointer position along the axis, relative to the track's start edge. */
  readonly pointer: number;
  readonly thumb: number;
  readonly trackPadding: number;
  readonly thumbMargin: number;
  readonly maxTravel: number;
  readonly content: number;
  readonly viewport: number;
  /** Horizontal under RTL: progress runs from the right. */
  readonly rtl: boolean;
  /** Whether the viewport's current `scrollLeft` is negative (RTL in browsers that use negative offsets). */
  readonly negativeOffsets: boolean;
}
/** The scroll position that puts the thumb's centre under a press on the track. */
export declare function scrollOffsetFromTrackPress({ pointer, thumb, trackPadding, thumbMargin, maxTravel, content, viewport, rtl, negativeOffsets }: TrackPressInput): number;
/** Which ends of each axis still have content past them. */
export interface OverflowEdges {
  readonly xStart: boolean;
  readonly xEnd: boolean;
  readonly yStart: boolean;
  readonly yEnd: boolean;
}
/** Per-edge thresholds (px of remaining scroll below which an edge counts as reached). */
export type OverflowEdgeThreshold = number | Partial<Record<keyof OverflowEdges, number>>;
/** A threshold as four non-negative numbers. */
export declare function normalizeEdgeThreshold(threshold: OverflowEdgeThreshold | undefined): Readonly<Record<keyof OverflowEdges, number>>;
/** Distances (px) from each end of each axis to the content past it. */
export interface EdgeDistances {
  readonly xStart: number;
  readonly xEnd: number;
  readonly yStart: number;
  readonly yEnd: number;
}
/**
 * Scroll distances from the start and end of each axis, normalised (snapped at the ends). An axis whose
 * scrollbar is hidden has none, and `offsetX` is the raw `scrollLeft` (negated under RTL).
 */
export declare function edgeDistances(viewport: {
  width: number;
  height: number;
}, content: {
  width: number;
  height: number;
}, offset: {
  x: number;
  y: number;
}, hidden: {
  x: boolean;
  y: boolean;
}, rtl: boolean): EdgeDistances;
/** Which edges have content past them: a distance beyond its threshold, on an axis that overflows. */
export declare function overflowEdges(distances: EdgeDistances, threshold: Readonly<Record<keyof OverflowEdges, number>>, hidden: {
  x: boolean;
  y: boolean;
}): OverflowEdges;
//#endregion