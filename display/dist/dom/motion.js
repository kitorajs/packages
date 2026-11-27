//#region src/dom/motion.ts
/** True when the user asked for reduced motion; false where `matchMedia` does not exist (SSR, tests). */
function prefersReducedMotion() {
	return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
/** True when `el` lays out right to left. */
function isRtl(el) {
	return getComputedStyle(el).direction === "rtl";
}
//#endregion
export { isRtl, prefersReducedMotion };
