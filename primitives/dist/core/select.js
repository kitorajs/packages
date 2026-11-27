//#region src/core/select.ts
/** A scroll offset within this many px of an edge counts as AT the edge (sub-pixel scrolling and rounding). */
const SCROLL_EDGE_TOLERANCE_PX = 1;
/** The farthest a scroller can scroll. */
function maxScrollOffset(scrollSize, clientSize) {
	return Math.max(0, scrollSize - clientSize);
}
/** A scroll offset with the edges snapped: within the tolerance of 0 it is 0, within the tolerance of `max` it is `max`, clamped in between. */
function normalizeScrollOffset(value, max) {
	if (max <= 0) return 0;
	const clamped = Math.min(max, Math.max(0, value));
	const nearStart = clamped <= 1;
	const nearEnd = max - clamped <= 1;
	if (nearStart && nearEnd) return clamped <= max - clamped ? 0 : max;
	if (nearStart) return 0;
	if (nearEnd) return max;
	return clamped;
}
/** Which scroll arrows show: ▲ once scrolled off the start, ▼ while there is more below. */
function scrollArrowVisibility(scrollTop, scrollHeight, clientHeight) {
	const max = maxScrollOffset(scrollHeight, clientHeight);
	const top = normalizeScrollOffset(scrollTop, max);
	return {
		up: top > 0,
		down: top < max
	};
}
/** How far from the viewport's top or bottom the trigger may be before the popup stops overlaying it (a popup that cannot grow either way is useless). */
const SELECT_TRIGGER_COLLISION_PX = 20;
/** The popup keeps this far from the viewport's left and right edges. */
const SELECT_EDGE_PADDING_PX = 5;
/** The margins the positioner falls back to when its style gives none. */
const SELECT_DEFAULT_MARGIN_PX = 10;
/** The smallest height an aligned popup may have before the layout falls back to the plain, anchored placement. */
const SELECT_DEFAULT_MIN_HEIGHT_PX = 100;
/**
* The first pass of `alignItemWithTrigger`. The popup's top is where the selected item's text centre lands on the value's centre; its bottom is the
* viewport's bottom edge (less the margins), so its ideal height is the room from there down. A popup taller than the viewport is cut to it and
* the rest becomes the scroll offset.
*/
function planSelectAlignment(input) {
	const { triggerRect, positionerRect, valueRect, textRect, rtl, viewportWidth, viewportHeight, marginTop, marginBottom, popupBorderBottom } = input;
	const usableHeight = viewportHeight - marginTop - marginBottom;
	const spaceBeneathTrigger = usableHeight - triggerRect.bottom + triggerRect.height;
	let alignedLeft = rtl ? triggerRect.right - positionerRect.width : triggerRect.left;
	let offsetY = 0;
	if (valueRect && textRect) {
		alignedLeft = positionerRect.left + (rtl ? valueRect.right - textRect.right : valueRect.left - textRect.left);
		const valueCenterFromTriggerTop = valueRect.top - triggerRect.top + valueRect.height / 2;
		offsetY = textRect.top - positionerRect.top + textRect.height / 2 - valueCenterFromTriggerTop;
	}
	const idealHeight = spaceBeneathTrigger + offsetY + marginBottom + popupBorderBottom;
	const height = Math.min(usableHeight, idealHeight);
	const maxRight = viewportWidth - 5;
	return {
		left: Math.min(Math.max(alignedLeft, 5), Math.max(5, maxRight - positionerRect.width)),
		height,
		scrollTop: idealHeight - height,
		idealHeight,
		usableHeight,
		maxHeight: usableHeight - marginTop - marginBottom
	};
}
/**
* The second pass, once the plan's height is applied and the scroller's real `maxScrollTop` is known. A list taller than the room is pinned to the
* viewport's bottom with the scroll offset that shows the selected item over the trigger; a list that fits is pinned by its top edge. A trigger
* too near the top or bottom of the viewport, a list that would be squeezed below `minHeight`, or a pinch-zoomed Safari give up (`fallback`).
*/
function finishSelectAlignment(input) {
	const { plan, maxScrollTop, triggerRect, positionerRect, viewportHeight, minHeight, maxPopupHeight, scrollHeight, marginTop, marginBottom, textCenterY, pinchZoomed } = input;
	const usableHeight = viewportHeight - marginTop - marginBottom;
	const topPositioned = plan.scrollTop >= maxScrollTop - 1;
	let height = plan.height;
	if (topPositioned) height = Math.min(usableHeight, positionerRect.height) - (plan.scrollTop - maxScrollTop);
	const tooNearEdge = triggerRect.top < 20 || triggerRect.bottom > usableHeight - 20;
	const tooSmall = Math.ceil(height) + 1 < Math.min(scrollHeight, minHeight);
	if (tooNearEdge || tooSmall || pinchZoomed) return { kind: "fallback" };
	const initialHeight = Math.max(minHeight, height);
	const popupTop = positionerRect.top;
	const popupHeight = positionerRect.height;
	const originY = textCenterY === void 0 || popupHeight <= 0 ? null : Math.min(100, Math.max(0, (textCenterY - popupTop) / popupHeight * 100));
	const reachedMax = initialHeight === usableHeight || height >= maxPopupHeight;
	if (topPositioned) {
		const topOffset = Math.max(0, usableHeight - plan.idealHeight);
		return {
			kind: "aligned",
			left: plan.left,
			height,
			anchor: {
				edge: "top",
				top: positionerRect.height >= plan.maxHeight ? 0 : topOffset
			},
			scrollTo: "end",
			transformOriginY: originY,
			reachedMax
		};
	}
	return {
		kind: "aligned",
		left: plan.left,
		height,
		anchor: { edge: "bottom" },
		scrollTo: plan.scrollTop,
		transformOriginY: originY,
		reachedMax
	};
}
/**
* An aligned popup that was cut short by the viewport grows as the list is scrolled toward the cut edge, so scrolling consumes the viewport's
* room before it scrolls the content: what the scroll offset says is still hidden becomes height, up to `maxAvailableHeight`.
*/
function growOnScroll(input) {
	const { currentHeight, maxAvailableHeight, scrollTop, maxScrollTop, pinnedTop } = input;
	const diff = pinnedTop ? maxScrollTop - scrollTop : scrollTop;
	const nextHeight = Math.min(currentHeight + diff, maxAvailableHeight);
	if (diff <= 1) {
		const delta = Math.max(0, Math.min(diff, maxAvailableHeight - currentHeight));
		return {
			...delta > 0 ? { height: currentHeight + delta } : null,
			scrollTop: pinnedTop ? maxScrollTop : 0,
			reachedMax: maxAvailableHeight - (currentHeight + delta) <= 1
		};
	}
	let nextScrollTop;
	let scrollToMax = false;
	let reachedMax = false;
	if (maxAvailableHeight - nextHeight > 1) {
		if (pinnedTop) scrollToMax = true;
		else nextScrollTop = 0;
	} else {
		reachedMax = true;
		if (!pinnedTop && scrollTop < maxScrollTop) nextScrollTop = scrollTop - (diff - (currentHeight + diff - maxAvailableHeight));
	}
	const height = Math.ceil(nextHeight);
	return {
		...height !== 0 ? { height } : null,
		...scrollToMax ? { scrollTop: Number.POSITIVE_INFINITY } : nextScrollTop !== void 0 ? { scrollTop: nextScrollTop } : null,
		reachedMax: reachedMax || height >= maxAvailableHeight - 1
	};
}
/** How often a held scroll arrow steps to the next item (ms). */
const SCROLL_ARROW_INTERVAL_MS = 40;
/**
* The scroll offset one step of a held scroll arrow goes to: ▲ reveals the item just above the first fully visible one, ▼ the item just below
* the last fully visible one, so the list moves item by item rather than by pixel. At the end it goes to the end.
*/
function scrollArrowTarget(items, up, scrollTop, clientHeight, arrowHeight, maxScrollTop) {
	if (up) {
		let firstVisible = 0;
		const visibleTop = scrollTop + arrowHeight - 1;
		for (let i = 0; i < items.length; i++) {
			const item = items[i];
			if (item && item.offsetTop >= visibleTop) {
				firstVisible = i;
				break;
			}
		}
		const target = Math.max(0, firstVisible - 1);
		const item = items[target];
		return target < firstVisible && item ? normalizeScrollOffset(item.offsetTop - arrowHeight, maxScrollTop) : 0;
	}
	let lastVisible = items.length - 1;
	const visibleBottom = scrollTop + clientHeight - arrowHeight + 1;
	for (let i = 0; i < items.length; i++) {
		const item = items[i];
		if (item && item.offsetTop + item.offsetHeight > visibleBottom) {
			lastVisible = Math.max(0, i - 1);
			break;
		}
	}
	const target = Math.min(items.length - 1, lastVisible + 1);
	const item = items[target];
	return target > lastVisible && item ? normalizeScrollOffset(item.offsetTop + item.offsetHeight - clientHeight + arrowHeight, maxScrollTop) : maxScrollTop;
}
//#endregion
export { SCROLL_ARROW_INTERVAL_MS, SCROLL_EDGE_TOLERANCE_PX, SELECT_DEFAULT_MARGIN_PX, SELECT_DEFAULT_MIN_HEIGHT_PX, SELECT_EDGE_PADDING_PX, SELECT_TRIGGER_COLLISION_PX, finishSelectAlignment, growOnScroll, maxScrollOffset, normalizeScrollOffset, planSelectAlignment, scrollArrowTarget, scrollArrowVisibility };
