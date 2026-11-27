//#region src/core/virtual.ts
/**
* A virtualizer's rendered indexes plus the pinned ones, ascending and
* without duplicates: what a range extractor returns so a pinned row stays
* mounted wherever the window is. Indexes outside `0 … count - 1` are dropped.
*/
function withPinned(rendered, pinned, count) {
	if (pinned.length === 0) return [...rendered];
	const all = new Set(rendered);
	for (const i of pinned) if (Number.isInteger(i) && i >= 0 && i < count) all.add(i);
	return [...all].toSorted((a, b) => a - b);
}
//#endregion
export { withPinned };
