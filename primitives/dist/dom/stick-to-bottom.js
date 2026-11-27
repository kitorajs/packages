//#region src/dom/stick-to-bottom.ts
/** Within this many px of the bottom counts as "at the bottom", so sub-pixel layout never unsticks. */
const STICK_THRESHOLD_PX = 48;
/** The attribute rows carry by default, for `scrollToItem` and for keeping the reader's place. */
const STICK_ITEM_ATTRIBUTE = "data-message-id";
/** Keys that scroll a focused scroller up: pressing one releases it. */
const UP_KEYS = /* @__PURE__ */ new Set([
	"PageUp",
	"ArrowUp",
	"Home"
]);
/** The rows of `content`: elements carrying `attribute`, or its children when none does. */
function rowsOf(content, attribute) {
	const marked = content.querySelectorAll(`[${attribute}]`);
	return marked.length > 0 ? Array.from(marked) : Array.from(content.children);
}
/** The first row whose bottom is below `top` (rows are in document order, so a binary search). */
function firstVisibleRow(rows, top) {
	let lo = 0;
	let hi = rows.length - 1;
	let found = null;
	while (lo <= hi) {
		const mid = lo + hi >> 1;
		const row = rows[mid];
		if (row.getBoundingClientRect().bottom > top) {
			found = row;
			hi = mid - 1;
		} else lo = mid + 1;
	}
	return found;
}
/** Scrolls `el` to `top`; sets `scrollTop` where `scrollTo` is missing (jsdom, which host apps' tests run in). */
function scrollToTop(el, top, smooth = false) {
	if (typeof el.scrollTo === "function") el.scrollTo({
		top,
		behavior: smooth ? "smooth" : "auto"
	});
	else el.scrollTop = top;
}
/** Whether a key event comes from a place where the arrow keys edit text rather than scroll. */
function isEditable(target) {
	if (!target || typeof target.closest !== "function") return false;
	return target.closest("input, textarea, select, [contenteditable]:not([contenteditable='false'])") !== null;
}
/**
* Keeps `scroller` pinned to its bottom while `content` grows, lets go the moment the reader scrolls
* UP, sticks again at the bottom, and keeps the reader's place when content above them changes.
* Layout changes that move scrollTop without the reader (a narrower pane) never unstick it.
*/
function createStickToBottom(scroller, content, options = {}) {
	const threshold = options.threshold ?? 48;
	const attribute = options.itemAttribute ?? "data-message-id";
	const preserve = options.preserveOnPrepend ?? true;
	let stuck = options.defaultStuck ?? true;
	let away = false;
	let lastTop = scroller.scrollTop;
	let dragging = false;
	let touchY = null;
	let anchor = null;
	const distanceToBottom = () => scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
	const atBottom = () => distanceToBottom() < threshold;
	const canScroll = () => scroller.scrollHeight > scroller.clientHeight;
	const setAway = (next) => {
		if (next === away) return;
		away = next;
		options.onAwayChange?.(next);
	};
	/** A change the engine makes on its own: reported to a controlling host. */
	const changeStuck = (next) => {
		if (next === stuck) return;
		stuck = next;
		options.onStuckChange?.(next);
	};
	const updateAway = () => setAway(!stuck && !atBottom());
	const captureAnchor = () => {
		if (!preserve) return;
		const top = scroller.getBoundingClientRect().top;
		const row = firstVisibleRow(rowsOf(content, attribute), top);
		anchor = row ? {
			row,
			offset: row.getBoundingClientRect().top - top
		} : null;
	};
	/** After layout: move scrollTop so the anchored row sits where it sat before. */
	const restoreAnchor = () => {
		if (!preserve || !anchor || !anchor.row.isConnected) return;
		const delta = anchor.row.getBoundingClientRect().top - scroller.getBoundingClientRect().top - anchor.offset;
		if (Math.abs(delta) < .5) return;
		scroller.scrollTop += delta;
		lastTop = scroller.scrollTop;
	};
	const pin = () => {
		scrollToTop(scroller, scroller.scrollHeight);
		lastTop = scroller.scrollTop;
	};
	const toBottom = (smooth = false) => {
		changeStuck(true);
		scrollToTop(scroller, scroller.scrollHeight, smooth);
		setAway(false);
	};
	/** The reader asked to scroll up: let go now, before the next growth pulls them back. */
	const release = () => {
		if (!stuck || !canScroll()) return;
		changeStuck(false);
	};
	const onScroll = () => {
		const top = scroller.scrollTop;
		if (top < lastTop - 1) {
			if (dragging || !atBottom()) changeStuck(false);
		} else if (atBottom()) changeStuck(true);
		lastTop = top;
		updateAway();
		if (!stuck) captureAnchor();
	};
	const onWheel = (event) => {
		if (event.deltaY < 0) release();
	};
	const onTouchStart = (event) => {
		touchY = event.touches[0]?.clientY ?? null;
	};
	const onTouchMove = (event) => {
		const y = event.touches[0]?.clientY;
		if (touchY !== null && y !== void 0 && y > touchY + 1) release();
		if (y !== void 0) touchY = y;
	};
	const onTouchEnd = () => {
		touchY = null;
	};
	const onKeyDown = (event) => {
		if (UP_KEYS.has(event.key) && !event.defaultPrevented && !isEditable(event.target)) release();
	};
	const onPointerDown = (event) => {
		if (event.target === scroller) dragging = true;
	};
	const onPointerUp = () => {
		dragging = false;
	};
	scroller.addEventListener("scroll", onScroll, { passive: true });
	scroller.addEventListener("wheel", onWheel, { passive: true });
	scroller.addEventListener("touchstart", onTouchStart, { passive: true });
	scroller.addEventListener("touchmove", onTouchMove, { passive: true });
	scroller.addEventListener("touchend", onTouchEnd, { passive: true });
	scroller.addEventListener("keydown", onKeyDown);
	scroller.addEventListener("pointerdown", onPointerDown);
	const doc = scroller.ownerDocument;
	doc.addEventListener("pointerup", onPointerUp);
	doc.addEventListener("pointercancel", onPointerUp);
	const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => {
		if (stuck) pin();
		else {
			restoreAnchor();
			captureAnchor();
		}
		updateAway();
	});
	ro?.observe(content);
	ro?.observe(scroller);
	if (!stuck) captureAnchor();
	return {
		toBottom,
		stick: () => toBottom(false),
		isStuck: () => stuck,
		isAway: () => away,
		setStuck(next) {
			if (next === stuck) return;
			stuck = next;
			if (next) {
				pin();
				setAway(false);
			} else {
				captureAnchor();
				updateAway();
			}
		},
		scrollToItem(id, { block = "start", smooth = false } = {}) {
			const row = rowsOf(content, attribute).find((el) => el.getAttribute(attribute) === id);
			if (!row) return false;
			const rowRect = row.getBoundingClientRect();
			const box = scroller.getBoundingClientRect();
			const delta = block === "start" ? rowRect.top - box.top : block === "end" ? rowRect.bottom - box.bottom : rowRect.top + rowRect.height / 2 - (box.top + box.height / 2);
			changeStuck(false);
			scrollToTop(scroller, scroller.scrollTop + delta, smooth);
			if (!smooth && atBottom()) changeStuck(true);
			lastTop = scroller.scrollTop;
			updateAway();
			captureAnchor();
			return true;
		},
		destroy() {
			scroller.removeEventListener("scroll", onScroll);
			scroller.removeEventListener("wheel", onWheel);
			scroller.removeEventListener("touchstart", onTouchStart);
			scroller.removeEventListener("touchmove", onTouchMove);
			scroller.removeEventListener("touchend", onTouchEnd);
			scroller.removeEventListener("keydown", onKeyDown);
			scroller.removeEventListener("pointerdown", onPointerDown);
			doc.removeEventListener("pointerup", onPointerUp);
			doc.removeEventListener("pointercancel", onPointerUp);
			ro?.disconnect();
		}
	};
}
//#endregion
export { STICK_ITEM_ATTRIBUTE, STICK_THRESHOLD_PX, createStickToBottom };
