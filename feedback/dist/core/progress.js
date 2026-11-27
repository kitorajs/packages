//#region src/core/progress.ts
/** Percent of `value` between `min` and `max`, clamped to 0–100; NaN reads 0. */
function progressPercent(value, min = 0, max = 100) {
	if (!Number.isFinite(value) || max <= min) return 0;
	return Math.min(100, Math.max(0, (value - min) / (max - min) * 100));
}
/** "1.2 MB of 4 MB · 32 s left" style remaining-time text, from bytes per second. */
function etaLabel(done, total, bytesPerSecond) {
	if (bytesPerSecond <= 0 || done >= total) return "";
	const s = Math.ceil((total - done) / bytesPerSecond);
	if (s < 60) return `${s} s left`;
	const m = Math.floor(s / 60);
	return m < 60 ? `${m} min left` : `${Math.floor(m / 60)} h ${m % 60} min left`;
}
//#endregion
export { etaLabel, progressPercent };
