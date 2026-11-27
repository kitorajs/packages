//#region src/core/palette.ts
/**
* The categorical slots in their fixed order: blue, orange, aqua, yellow, magenta, green, violet, red.
* The order is the colour-blind safety mechanism (adjacent slots stay distinguishable under the common
* colour-vision deficiencies), so series take slots in order and are never cycled past eight.
*/
const SERIES_COLORS = [
	"var(--dkc-1)",
	"var(--dkc-2)",
	"var(--dkc-3)",
	"var(--dkc-4)",
	"var(--dkc-5)",
	"var(--dkc-6)",
	"var(--dkc-7)",
	"var(--dkc-8)"
];
/** The number of categorical slots; a ninth series should fold into "Other" rather than reuse a colour. */
const SERIES_SLOTS = SERIES_COLORS.length;
/** The colour for the series at `index`; past the last slot it falls back to the muted ink, never a repeat. */
function seriesColor(index) {
	return SERIES_COLORS[index] ?? "var(--dkc-muted)";
}
/**
* A sequential (one hue, light → dark) colour for a 0–1 magnitude, mixed in OKLCH between the surface-side
* and the deep end of the ramp, so a heatmap reads lighter = less in both themes.
*/
function sequentialColor(t) {
	return `color-mix(in oklch, var(--dkc-seq-hi) ${Math.round(Math.min(1, Math.max(0, t)) * 100)}%, var(--dkc-seq-lo))`;
}
/** The kit's palette on the `--dkc-*` tokens. */
const DEFAULT_PALETTE = {
	series: seriesColor,
	sequential: sequentialColor,
	slots: SERIES_SLOTS,
	other: "var(--dkc-muted)"
};
/** A palette from your own colours (any CSS colour); `sequential` defaults to mixing the first colour into the surface. */
function createPalette(colors, options = {}) {
	const first = colors[0] ?? "var(--dkc-1)";
	const other = options.other ?? "var(--dkc-muted)";
	return {
		series: (index) => colors[index] ?? other,
		sequential: options.sequential ?? ((t) => `color-mix(in oklch, ${first} ${Math.round(Math.min(1, Math.max(0, t)) * 100)}%, var(--dkc-surface))`),
		slots: Math.max(1, colors.length),
		other
	};
}
//#endregion
export { DEFAULT_PALETTE, SERIES_COLORS, SERIES_SLOTS, createPalette, sequentialColor, seriesColor };
