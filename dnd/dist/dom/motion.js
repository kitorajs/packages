import { hasDom } from "./env.js";
//#region src/dom/motion.ts
/** The custom properties read by `motionTiming`; set them on any ancestor of the list (or `:root`). */
const MOTION_VARS = {
	duration: "--dnd-duration",
	dropDuration: "--dnd-drop-duration",
	easing: "--dnd-easing"
};
/**
* Easing presets. `spring` is a CSS `linear()` curve sampled from a damped
* spring (stiffness 170, damping 18, mass 1, 0.6 s): it overshoots by 5%
* and settles, with no JavaScript physics per frame. Pair it with a
* `--dnd-duration` near 600ms, the length it was sampled over.
*/
const DND_EASINGS = {
	standard: "cubic-bezier(0.2, 0.8, 0.2, 1)",
	spring: "linear(0, 0.046, 0.156, 0.297, 0.447, 0.59, 0.715, 0.82, 0.901, 0.962, 1.004, 1.03, 1.044, 1.05, 1.049, 1.044, 1.037, 1.03, 1.023, 1.016, 1.011, 1.006, 1.003, 1, 1)"
};
/** Shift and commit animation length when `--dnd-duration` is unset, in ms. */
const DEFAULT_DURATION_MS = 200;
/** Drop animation length when `--dnd-drop-duration` is unset, in ms; shorter than a shift so the drop feels like it lands. */
const DEFAULT_DROP_DURATION_MS = 180;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const MS_PER_SECOND = 1e3;
/** True when the user asked for reduced motion (D77); false on a server or where `matchMedia` is missing. */
function prefersReducedMotion() {
	return hasDom() && typeof matchMedia === "function" && matchMedia(REDUCED_MOTION_QUERY).matches;
}
/**
* How a surface treats motion: `auto` follows `prefers-reduced-motion`,
* `never` turns every animation off (tests, a "no animation" setting),
* `always` ignores the media query (only for a demo that compares both).
*/
const MOTION_POLICIES = [
	"auto",
	"never",
	"always"
];
/** The one question every animation asks first. */
function motionAllowed(policy = "auto") {
	if (policy === "never") return false;
	if (policy === "always") return true;
	return !prefersReducedMotion();
}
/** Parses a CSS time (`200ms`, `0.2s`, a bare number = ms); NaN for anything else. */
function parseTime(value) {
	const text = value.trim();
	if (text === "") return NaN;
	if (text.endsWith("ms")) return Number.parseFloat(text);
	if (text.endsWith("s")) return Number.parseFloat(text) * MS_PER_SECOND;
	return Number(text);
}
function timeOr(value, fallback) {
	const ms = parseTime(value);
	return Number.isFinite(ms) && ms >= 0 ? ms : fallback;
}
/** The timing for animations on `el`, read from the custom properties it inherits (D73), else the defaults. */
function motionTiming(el) {
	if (!el || !hasDom()) return {
		duration: 200,
		dropDuration: 180,
		easing: DND_EASINGS.standard
	};
	const style = getComputedStyle(el);
	const easing = style.getPropertyValue(MOTION_VARS.easing).trim();
	return {
		duration: timeOr(style.getPropertyValue(MOTION_VARS.duration), 200),
		dropDuration: timeOr(style.getPropertyValue(MOTION_VARS.dropDuration), 180),
		easing: easing === "" ? DND_EASINGS.standard : easing
	};
}
//#endregion
export { DEFAULT_DROP_DURATION_MS, DEFAULT_DURATION_MS, DND_EASINGS, MOTION_POLICIES, MOTION_VARS, motionAllowed, motionTiming, parseTime, prefersReducedMotion };
