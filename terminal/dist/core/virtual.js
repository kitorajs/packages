//#region src/core/virtual.ts
/** Rows rendered beyond each edge of the viewport, so a fast scroll never shows a blank band. */
const VIRTUAL_OVERSCAN_ROWS = 12;
/** How close to the bottom (in px) still counts as "at the bottom" for follow-tail decisions. */
const STICK_TO_BOTTOM_SLACK_PX = 4;
/** The rows to render for one scroll position. Clamps every input, so a stale scrollTop after the list shrank still yields a valid window. */
function virtualWindow({ count, rowHeight, scrollTop, viewportHeight, overscan = 12 }) {
	const rows = Math.max(0, Math.floor(count));
	const height = rowHeight > 0 ? rowHeight : 1;
	const totalHeight = rows * height;
	if (rows === 0) return {
		start: 0,
		end: 0,
		offsetTop: 0,
		totalHeight
	};
	const top = Math.min(Math.max(0, scrollTop), Math.max(0, totalHeight - viewportHeight));
	const first = Math.floor(top / height);
	const visible = Math.ceil(Math.max(0, viewportHeight) / height) + 1;
	const start = Math.max(0, first - overscan);
	return {
		start,
		end: Math.min(rows, first + visible + overscan),
		offsetTop: start * height,
		totalHeight
	};
}
/** Whether a scroller is at (or within `slack` px of) its bottom; the follow-tail switch reads this. */
function isAtBottom(scrollTop, scrollHeight, clientHeight, slack = 4) {
	return scrollHeight - (scrollTop + clientHeight) <= slack;
}
/** The scrollTop that brings row `index` fully into view, or `undefined` when it already is. */
function scrollTopForRow(index, rowHeight, scrollTop, viewportHeight) {
	const top = index * rowHeight;
	const bottom = top + rowHeight;
	if (top < scrollTop) return top;
	if (bottom > scrollTop + viewportHeight) return bottom - viewportHeight;
}
//#endregion
export { STICK_TO_BOTTOM_SLACK_PX, VIRTUAL_OVERSCAN_ROWS, isAtBottom, scrollTopForRow, virtualWindow };
