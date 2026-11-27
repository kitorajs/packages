//#region src/dom/overflow-fit.ts
/**
* How many items fit, counted from the end that stays (the leading items by default, the trailing ones with `collapseFrom: "start"`).
* Every item fits when their sizes and gaps add up to `available` and `maxVisible` allows them all; otherwise the most items from the
* kept end that fit beside the overflow control (`reserve`, plus a gap before it), never more than `maxVisible`. Items keep their order:
* an item never skips ahead of one that overflowed, so the row and the overflow list together read in the source order. A sub-pixel
* tolerance absorbs rounding in measured fractional sizes.
*/
function fitOverflow({ sizes, available, gap = 0, reserve = 0, collapseFrom = "end", maxVisible }) {
	const EPSILON = .5;
	const n = sizes.length;
	const cap = maxVisible === void 0 ? n : Math.max(0, Math.min(n, Math.floor(maxVisible)));
	const sizeAt = (step) => sizes[collapseFrom === "start" ? n - 1 - step : step] ?? 0;
	if (cap === n) {
		let all = 0;
		for (let i = 0; i < n; i++) all += sizeAt(i) + (i > 0 ? gap : 0);
		if (all <= available + EPSILON) return n;
	}
	let used = reserve;
	let count = 0;
	for (let i = 0; i < cap; i++) {
		const next = used + sizeAt(i) + gap;
		if (next > available + EPSILON) break;
		used = next;
		count = i + 1;
	}
	return count;
}
const sizeOf = (element, axis) => {
	const rect = element.getBoundingClientRect();
	return axis === "inline" ? rect.width : rect.height;
};
const px = (value) => {
	const parsed = Number.parseFloat(value ?? "");
	return Number.isFinite(parsed) ? parsed : 0;
};
/** The content size of `container` along `axis`: its border box less padding and border, so a padded bar measures what its items can use. */
function availableIn(container, axis) {
	const style = getComputedStyle(container);
	const box = sizeOf(container, axis);
	const edges = axis === "inline" ? px(style.paddingInlineStart) + px(style.paddingInlineEnd) + px(style.borderInlineStartWidth) + px(style.borderInlineEndWidth) : px(style.paddingBlockStart) + px(style.paddingBlockEnd) + px(style.borderBlockStartWidth) + px(style.borderBlockEndWidth);
	return Math.max(0, box - edges);
}
/**
* Measures the items against the box now, and again whenever the box or any measuring copy resizes, calling `onFit` when the fitted count
* changes. Returns a function that stops it. Without `ResizeObserver` (an old browser, a test) the first measure is the only one: the row
* then shows what fitted at mount. The caller re-subscribes when its items change (the measuring copies are new nodes).
*/
function observeOverflow({ container, items, reserve, gapSource, axis = "inline", collapseFrom = "end", maxVisible, onFit }) {
	let last = -1;
	const measure = () => {
		const gapElement = gapSource?.();
		const gapStyle = gapElement ? getComputedStyle(gapElement) : null;
		const count = fitOverflow({
			sizes: items().map((item) => sizeOf(item, axis)),
			available: availableIn(container, axis),
			gap: px(axis === "inline" ? gapStyle?.columnGap : gapStyle?.rowGap),
			reserve: (() => {
				const element = reserve?.();
				return element ? sizeOf(element, axis) : 0;
			})(),
			collapseFrom,
			maxVisible
		});
		if (count === last) return;
		last = count;
		onFit(count);
	};
	measure();
	if (typeof ResizeObserver === "undefined") return () => {};
	const observer = new ResizeObserver(measure);
	observer.observe(container);
	for (const item of items()) observer.observe(item);
	const reserveElement = reserve?.();
	if (reserveElement) observer.observe(reserveElement);
	return () => observer.disconnect();
}
//#endregion
export { fitOverflow, observeOverflow };
