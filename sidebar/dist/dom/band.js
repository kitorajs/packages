//#region src/dom/band.ts
/** Tailwind's `md` (768) and `lg` (1024) widths, used when no breakpoints are passed. */
const DEFAULT_BREAKPOINTS = {
	tablet: 768,
	desktop: 1024
};
/** The band for a viewport `width`. */
function bandFor(width, breakpoints = DEFAULT_BREAKPOINTS) {
	return width >= breakpoints.desktop ? "desktop" : width >= breakpoints.tablet ? "tablet" : "phone";
}
/** Calls `onChange` with the band now and whenever it changes; returns the stop function. No-op without `matchMedia`. */
function watchBand(onChange, breakpoints = DEFAULT_BREAKPOINTS, win = typeof window === "undefined" ? null : window) {
	if (!win || typeof win.matchMedia !== "function") return () => void 0;
	const queries = [win.matchMedia(`(min-width: ${breakpoints.tablet}px)`), win.matchMedia(`(min-width: ${breakpoints.desktop}px)`)];
	const emit = () => onChange(bandFor(win.innerWidth, breakpoints));
	for (const q of queries) q.addEventListener("change", emit);
	emit();
	return () => {
		for (const q of queries) q.removeEventListener("change", emit);
	};
}
/** True when the user asked for reduced motion (the width transition turns off, S22). */
function prefersReducedMotion(win = typeof window === "undefined" ? null : window) {
	return win !== null && typeof win.matchMedia === "function" && win.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
//#endregion
export { DEFAULT_BREAKPOINTS, bandFor, prefersReducedMotion, watchBand };
