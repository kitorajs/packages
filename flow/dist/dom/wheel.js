//#region src/dom/wheel.ts
/** What a plain wheel does on the canvas: pan, or zoom at the cursor. */
const WHEEL_MODES = ["pan", "zoom"];
/** Wheel delta to zoom factor: zoom × exp(-delta × k). */
const WHEEL_ZOOM_K = .0015;
/** The same for a trackpad pinch, whose deltas are much smaller. */
const PINCH_ZOOM_K = .01;
/** Below this |deltaY|, a Ctrl+wheel is read as a trackpad pinch. */
const PINCH_DELTA_MAX = 50;
/** Reads one wheel event; `at` is the cursor relative to the pane. Shift+wheel pans sideways. */
function wheelIntent(e, at, mode = "pan") {
	if (e.ctrlKey || e.metaKey || mode === "zoom") {
		const k = e.ctrlKey && !e.metaKey && Math.abs(e.deltaY) < PINCH_DELTA_MAX ? PINCH_ZOOM_K : WHEEL_ZOOM_K;
		return {
			type: "zoom",
			factor: Math.exp(-e.deltaY * k),
			at
		};
	}
	const sideways = e.shiftKey && e.deltaX === 0;
	return {
		type: "pan",
		dx: sideways ? e.deltaY : e.deltaX,
		dy: sideways ? 0 : e.deltaY
	};
}
//#endregion
export { PINCH_ZOOM_K, WHEEL_MODES, WHEEL_ZOOM_K, wheelIntent };
