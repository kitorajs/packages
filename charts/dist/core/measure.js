//#region src/core/measure.ts
/** Font size of tick labels in pixels; the default estimate assumes it. */
const TICK_FONT = 11;
/** Average advance of a tabular digit at TICK_FONT in the Geist / system sans. */
const CHAR_WIDTH = 6.4;
/** The width a list of labels needs, estimated from their length (no DOM, so SSR lays out the same). */
function labelWidth(labels) {
	return labels.reduce((max, label) => Math.max(max, label.length * CHAR_WIDTH), 0);
}
/** The default `TextMeasure`: the character-count estimate. */
const ESTIMATE_MEASURE = { labelWidth };
/**
* Thins labels so they do not collide: keeps every k-th tick where k is the smallest step that leaves
* `minGap` pixels between neighbours. The first tick always stays.
*/
function thinTicks(ticks, minGap, axis = "x", measure = ESTIMATE_MEASURE) {
	if (ticks.length < 2) return [...ticks];
	const spacing = Math.abs(ticks[1].position - ticks[0].position);
	const widest = axis === "x" ? measure.labelWidth(ticks.map((t) => t.label)) : 13;
	const every = spacing <= 0 ? 1 : Math.max(1, Math.ceil((widest + minGap) / spacing));
	return ticks.filter((_, i) => i % every === 0);
}
//#endregion
export { CHAR_WIDTH, ESTIMATE_MEASURE, TICK_FONT, labelWidth, thinTicks };
