//#region src/dom/truncation.ts
/**
* Whether `element` hides part of its content: its scroll size is larger than its box on `axis`. A single-line box is
* measured on its width only, because glyphs in a tight line height overflow it vertically by a pixel or two without
* hiding any text. Returns `false` for a box with no layout (detached, `display: none`, a test without layout).
*/
function isTruncated(element, axis = "inline") {
	if (axis === "block") return element.clientHeight > 0 && element.scrollHeight > element.clientHeight + 1;
	return element.clientWidth > 0 && element.scrollWidth > element.clientWidth;
}
/**
* Call `onChange` with whether `element` is truncated now, and again whenever that changes: when it is resized and
* when its text changes (a label renamed in place keeps its box's size but not its text's). Returns the function that
* stops it. Without `ResizeObserver` or `MutationObserver` (an old browser, a test) only the first reading is made.
*/
function observeTruncation(element, onChange, axis = "inline") {
	let last;
	const read = () => {
		const next = isTruncated(element, axis);
		if (next === last) return;
		last = next;
		onChange(next);
	};
	read();
	const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(read);
	resize?.observe(element);
	const mutation = typeof MutationObserver === "undefined" ? null : new MutationObserver(read);
	mutation?.observe(element, {
		characterData: true,
		childList: true,
		subtree: true
	});
	return () => {
		resize?.disconnect();
		mutation?.disconnect();
	};
}
//#endregion
export { isTruncated, observeTruncation };
