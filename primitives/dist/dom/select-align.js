import { maxScrollOffset } from "../core/scroll-area.js";
import { finishSelectAlignment, growOnScroll, planSelectAlignment } from "../core/select.js";
//#region src/dom/select-align.ts
/** The positioner's inline styles as they are now. */
function captureSelectPositionerStyles(positioner) {
	const { style } = positioner;
	return {
		top: style.top || "0",
		left: style.left || "0",
		right: style.right,
		height: style.height,
		bottom: style.bottom,
		minHeight: style.minHeight,
		maxHeight: style.maxHeight,
		marginTop: style.marginTop,
		marginBottom: style.marginBottom
	};
}
/** Puts back styles captured by `captureSelectPositionerStyles`. */
function restoreSelectPositionerStyles(element, styles) {
	if (element) Object.assign(element.style, styles);
}
const TRANSFORM_RESETS = [
	["transform", "none"],
	["scale", "1"],
	["translate", "0 0"]
];
/** Removes the transforms that would move the popup while it is measured; returns the function that puts them back. */
function unsetTransforms(popup) {
	const originals = /* @__PURE__ */ new Map();
	for (const [property, value] of TRANSFORM_RESETS) {
		originals.set(property, popup.style.getPropertyValue(property));
		popup.style.setProperty(property, value, "important");
	}
	return () => {
		for (const [property] of TRANSFORM_RESETS) {
			const original = originals.get(property);
			if (original) popup.style.setProperty(property, original);
			else popup.style.removeProperty(property);
		}
	};
}
function rectOf(element) {
	const { left, right, top, bottom, width, height } = element.getBoundingClientRect();
	return {
		left,
		right,
		top,
		bottom,
		width,
		height
	};
}
/** The popup's `max-height` in px, or `Infinity` when it has none (or one that is not in px, such as `var(--available-height)` before layout). */
function maxPopupHeightOf(popup) {
	const maxHeight = getComputedStyle(popup).maxHeight || "";
	return maxHeight.endsWith("px") ? Number.parseFloat(maxHeight) || Number.POSITIVE_INFINITY : Number.POSITIVE_INFINITY;
}
function maxScrollTopOf(scroller) {
	return maxScrollOffset(scroller.scrollHeight, scroller.clientHeight);
}
/** True in a Safari that is pinch-zoomed: it does not place a fixed popup where the layout says. */
function isPinchZoomedSafari(window) {
	if ((window.visualViewport?.scale ?? 1) === 1) return false;
	const agent = window.navigator.userAgent;
	return /safari/i.test(agent) && !/chrome|chromium|crios|android/i.test(agent);
}
/**
* Lays the popup over the trigger so the selected item's text sits on the value it replaces. The popup is pinned to the viewport's bottom (a list
* taller than the room, scrolled so the selected item shows) or by its top edge (a list that fits). The caller measured nothing yet: the
* positioner is as the browser laid it out, at its natural size. Returns `fallback` when the layout would be unusable; the styles written so far
* are then the caller's to restore.
*/
function alignSelectPopup(elements, rtl) {
	const { trigger, positioner, popup, scroller, value, text } = elements;
	const restoreTransforms = unsetTransforms(popup);
	popup.style.removeProperty("--transform-origin");
	try {
		const doc = trigger.ownerDocument;
		const win = doc.defaultView ?? window;
		const positionerStyles = getComputedStyle(positioner);
		const popupStyles = getComputedStyle(popup);
		const triggerRect = rectOf(trigger);
		const positionerRect = rectOf(positioner);
		const marginTop = Number.parseFloat(positionerStyles.marginTop) || 10;
		const marginBottom = Number.parseFloat(positionerStyles.marginBottom) || 10;
		const minHeight = Number.parseFloat(positionerStyles.minHeight) || 100;
		const valueRect = value && text ? rectOf(value) : void 0;
		const textRect = value && text ? rectOf(text) : void 0;
		const input = {
			triggerRect,
			positionerRect,
			valueRect,
			textRect,
			rtl,
			viewportWidth: doc.documentElement.clientWidth,
			viewportHeight: doc.documentElement.clientHeight,
			marginTop,
			marginBottom,
			minHeight,
			maxPopupHeight: maxPopupHeightOf(popup),
			popupBorderBottom: Number.parseFloat(popupStyles.borderBottomWidth) || 0,
			scrollHeight: scroller.scrollHeight
		};
		const plan = planSelectAlignment(input);
		positioner.style.left = `${plan.left}px`;
		positioner.style.height = `${plan.height}px`;
		positioner.style.marginTop = `${marginTop}px`;
		positioner.style.marginBottom = `${marginBottom}px`;
		popup.style.height = "100%";
		const result = finishSelectAlignment({
			...input,
			plan,
			maxScrollTop: maxScrollTopOf(scroller),
			textCenterY: textRect ? textRect.top + textRect.height / 2 : void 0,
			pinchZoomed: isPinchZoomedSafari(win)
		});
		if (result.kind === "fallback") return { kind: "fallback" };
		positioner.style.height = `${result.height}px`;
		if (result.anchor.edge === "top") positioner.style.top = result.anchor.top === 0 ? "0" : `${result.anchor.top}px`;
		else positioner.style.bottom = "0";
		scroller.scrollTop = result.scrollTo === "end" ? maxScrollTopOf(scroller) : result.scrollTo;
		if (result.transformOriginY !== null) popup.style.setProperty("--transform-origin", `50% ${result.transformOriginY}%`);
		return {
			kind: "aligned",
			reachedMax: result.reachedMax
		};
	} finally {
		restoreTransforms();
	}
}
/**
* An aligned popup that was cut short by the viewport grows as the list is scrolled toward the cut edge (the scroll offset that is still hidden
* becomes height). Returns whether the popup has now reached its largest size.
*/
function growAlignedSelect(elements) {
	const { positioner, popup, scroller } = elements;
	const pinnedTop = positioner.style.top === "0px";
	const pinnedBottom = positioner.style.bottom === "0px";
	if (!pinnedTop && !pinnedBottom) return null;
	const doc = positioner.ownerDocument;
	const positionerStyles = getComputedStyle(positioner);
	const marginTop = Number.parseFloat(positionerStyles.marginTop);
	const marginBottom = Number.parseFloat(positionerStyles.marginBottom);
	const maxAvailableHeight = Math.min(doc.documentElement.clientHeight - marginTop - marginBottom, maxPopupHeightOf(popup));
	const grow = growOnScroll({
		currentHeight: positioner.getBoundingClientRect().height,
		maxAvailableHeight,
		scrollTop: scroller.scrollTop,
		maxScrollTop: maxScrollTopOf(scroller),
		pinnedTop
	});
	if (grow.height !== void 0) positioner.style.height = `${grow.height}px`;
	if (grow.scrollTop !== void 0) {
		const max = maxScrollTopOf(scroller);
		const target = Math.min(max, Math.max(0, grow.scrollTop));
		if (Math.abs(scroller.scrollTop - target) > 1) scroller.scrollTop = target;
	}
	return grow.reachedMax;
}
//#endregion
export { alignSelectPopup, captureSelectPositionerStyles, growAlignedSelect, maxPopupHeightOf, restoreSelectPositionerStyles };
