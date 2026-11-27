//#region src/core/chart.ts
/** The next hidden-set after toggling `key`; the last visible key cannot be hidden (an empty plot reads as "no data"). */
function toggleHidden(hidden, key, keys) {
	const next = new Set(hidden);
	if (next.has(key)) next.delete(key);
	else if (keys.filter((k) => !next.has(k)).length > 1) next.add(key);
	return next;
}
//#endregion
export { toggleHidden };
