//#region src/core/numbers.ts
/** The change from `previous` to `current`. */
function trendOf(current, previous) {
	const delta = current - previous;
	return {
		delta,
		ratio: previous === 0 ? null : delta / Math.abs(previous),
		direction: delta > 0 ? "up" : delta < 0 ? "down" : "flat"
	};
}
/** Whether a direction is good news: for most metrics up is good, for costs, latency and errors (`invert`) down is. */
function trendTone(direction, invert = false) {
	if (direction === "flat") return "neutral";
	return (direction === "up" ? !invert : invert) ? "positive" : "negative";
}
/** `12.4K`, `3.1M`; numbers under 1,000 keep `maximumFractionDigits`. */
function formatCompact(value, locale, maximumFractionDigits = 1) {
	return new Intl.NumberFormat(locale, {
		notation: "compact",
		maximumFractionDigits
	}).format(value);
}
/** `+12.5%` / `−3.0%`, with a real minus sign; null ratio → `—`. */
function formatRatio(ratio, locale) {
	if (ratio === null) return "—";
	return new Intl.NumberFormat(locale, {
		style: "percent",
		maximumFractionDigits: 1,
		minimumFractionDigits: 1,
		signDisplay: "exceptZero"
	}).format(ratio).replace("-", "−");
}
//#endregion
export { formatCompact, formatRatio, trendOf, trendTone };
