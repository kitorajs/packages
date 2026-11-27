//#region src/dom/motion.d.ts
/** The custom properties read by `motionTiming`; set them on any ancestor of the list (or `:root`). */
export declare const MOTION_VARS: {
  readonly duration: "--dnd-duration";
  readonly dropDuration: "--dnd-drop-duration";
  readonly easing: "--dnd-easing";
};
/**
 * Easing presets. `spring` is a CSS `linear()` curve sampled from a damped
 * spring (stiffness 170, damping 18, mass 1, 0.6 s): it overshoots by 5%
 * and settles, with no JavaScript physics per frame. Pair it with a
 * `--dnd-duration` near 600ms, the length it was sampled over.
 */
export declare const DND_EASINGS: {
  readonly standard: "cubic-bezier(0.2, 0.8, 0.2, 1)";
  readonly spring: "linear(0, 0.046, 0.156, 0.297, 0.447, 0.59, 0.715, 0.82, 0.901, 0.962, 1.004, 1.03, 1.044, 1.05, 1.049, 1.044, 1.037, 1.03, 1.023, 1.016, 1.011, 1.006, 1.003, 1, 1)";
};
/** Shift and commit animation length when `--dnd-duration` is unset, in ms. */
export declare const DEFAULT_DURATION_MS = 200;
/** Drop animation length when `--dnd-drop-duration` is unset, in ms; shorter than a shift so the drop feels like it lands. */
export declare const DEFAULT_DROP_DURATION_MS = 180;
/** Resolved timing for one animation. */
export interface MotionTiming {
  readonly duration: number;
  readonly dropDuration: number;
  readonly easing: string;
}
/** True when the user asked for reduced motion (D77); false on a server or where `matchMedia` is missing. */
export declare function prefersReducedMotion(): boolean;
/**
 * How a surface treats motion: `auto` follows `prefers-reduced-motion`,
 * `never` turns every animation off (tests, a "no animation" setting),
 * `always` ignores the media query (only for a demo that compares both).
 */
export declare const MOTION_POLICIES: readonly ["auto", "never", "always"];
/** How a surface treats motion: one of `MOTION_POLICIES`. */
export type MotionPolicy = (typeof MOTION_POLICIES)[number];
/** The one question every animation asks first. */
export declare function motionAllowed(policy?: MotionPolicy): boolean;
/** Parses a CSS time (`200ms`, `0.2s`, a bare number = ms); NaN for anything else. */
export declare function parseTime(value: string): number;
/** The timing for animations on `el`, read from the custom properties it inherits (D73), else the defaults. */
export declare function motionTiming(el: Element | null): MotionTiming;
//#endregion