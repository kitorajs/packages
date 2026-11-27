import { Point, Rect } from "../core/geometry.js";
import { MotionPolicy } from "./motion.js";
//#region src/dom/flip.d.ts
/** Which path `animateCommit` took: the closed set, for demos and tests. */
export declare const COMMIT_ANIMATIONS: readonly ["view-transition", "flip", "none"];
/** Which path `animateCommit` took: one of `COMMIT_ANIMATIONS`. */
export type CommitAnimation = (typeof COMMIT_ANIMATIONS)[number];
/** Boxes recorded before a mutation (FLIP's First). */
export type LayoutSnapshot = ReadonlyMap<Element, Rect>;
/** Records the on-screen elements' boxes (FLIP's First); off-screen ones are left out so they never animate. */
export declare function captureLayout(elements: Iterable<Element>): LayoutSnapshot;
/** The FLIP offset from where an element was to where it is now. */
export declare function flipOffset(first: Rect, last: Rect): Point;
/** FLIP options. */
export interface FlipOptions {
  readonly duration?: number;
  readonly easing?: string;
  readonly motion?: MotionPolicy;
}
/**
 * Animates every element in `snapshot` that is still connected from its old
 * box to its current one (Invert, Play); returns the running animations.
 * Animations are WAAPI, so they leave no inline transform behind when they finish.
 */
export declare function playFlip(snapshot: LayoutSnapshot, options?: FlipOptions): Animation[];
/** True when the document can run a View Transition (D75); false on a server, in jsdom and in older browsers. */
export declare function supportsViewTransitions(): boolean;
/** `animateCommit` options. */
export interface CommitOptions extends FlipOptions {
  /** Use View Transitions when available (default true); false forces FLIP, for comparison and for surfaces with their own transition names. */
  readonly viewTransitions?: boolean;
}
/** What `animateCommit` returns: the path it took and a promise that settles when the animation is over. */
export interface CommitResult {
  readonly animation: CommitAnimation;
  readonly finished: Promise<void>;
}
/**
 * Runs `mutate` and animates `elements` (read before and after) from their old
 * layout to the new one; see the file header for the three paths. With View
 * Transitions the mutation runs inside the transition's update callback, a
 * task later; on the other paths it runs before this function returns.
 */
export declare function animateCommit(elements: () => Iterable<Element>, mutate: () => void, options?: CommitOptions): CommitResult;
//#endregion