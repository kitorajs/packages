import { intersectRects } from "../core/placement-geometry.js";
import { computeAnchoredPosition } from "../core/position.js";
import { anchorElement, composedParent, isOverflowElement } from "./auto-update.js";
//#region src/dom/anchored-position.ts
const CONTAINING_BLOCK_PROPS = [
	"transform",
	"translate",
	"scale",
	"rotate",
	"perspective"
];
const WILL_CHANGE = [
	"transform",
	"translate",
	"scale",
	"rotate",
	"perspective",
	"filter"
];
const CONTAIN = [
	"paint",
	"layout",
	"strict",
	"content"
];
/** True when an element makes itself the containing block of `position: fixed` (and absolute) descendants. */
function isContainingBlock(element) {
	const css = getComputedStyle(element);
	return CONTAINING_BLOCK_PROPS.some((property) => {
		const value = css.getPropertyValue(property);
		return value !== "" && value !== "none";
	}) || css.containerType !== "" && css.containerType !== void 0 && css.containerType !== "normal" || css.backdropFilter !== "" && css.backdropFilter !== void 0 && css.backdropFilter !== "none" || css.filter !== "" && css.filter !== void 0 && css.filter !== "none" || WILL_CHANGE.some((value) => css.willChange.includes(value)) || CONTAIN.some((value) => css.contain.includes(value));
}
/** True when an element is positioned (anything but `static`; an unset value, as an environment without a stylesheet reports, is static). */
function isPositioned(element) {
	const position = getComputedStyle(element).position;
	return position !== "static" && position !== "";
}
/** The element a popup of the given positioning is laid out against, or null for the viewport (fixed) or the page (absolute). */
function containingBlockOf(element, strategy) {
	const root = element.ownerDocument.documentElement;
	let node = composedParent(element);
	while (node && node.nodeType !== 9 && node !== root) {
		if (node.nodeType === 1) {
			const candidate = node;
			if (isContainingBlock(candidate)) return candidate;
			if (strategy === "absolute" && isPositioned(candidate)) return candidate;
		}
		node = composedParent(node);
	}
	return null;
}
/** The viewport point that is (0, 0) in the popup's coordinate space. */
function originOf(block, strategy, doc) {
	if (block) {
		const rect = block.getBoundingClientRect();
		const bodyWithoutOwnScroll = block === doc.body && !isOverflowElement(doc.documentElement);
		return {
			x: rect.left + block.clientLeft - (bodyWithoutOwnScroll ? 0 : block.scrollLeft),
			y: rect.top + block.clientTop - (bodyWithoutOwnScroll ? 0 : block.scrollTop)
		};
	}
	if (strategy === "fixed") return {
		x: 0,
		y: 0
	};
	const html = doc.documentElement.getBoundingClientRect();
	return {
		x: html.left,
		y: html.top
	};
}
function toLocal(rect, origin) {
	return {
		x: rect.x - origin.x,
		y: rect.y - origin.y,
		width: rect.width,
		height: rect.height
	};
}
/** The viewport as a rectangle in viewport pixels (the visual viewport when the browser has one, minus nothing else). */
function viewportRect(doc) {
	const win = doc.defaultView ?? window;
	const html = doc.documentElement;
	const visual = win.visualViewport;
	return {
		x: 0,
		y: 0,
		width: visual?.width ?? html.clientWidth,
		height: visual?.height ?? html.clientHeight
	};
}
/** An element's padding box without scrollbars: what its overflow clips its descendants to. */
function innerRect(element) {
	const box = element.getBoundingClientRect();
	return {
		x: box.left + element.clientLeft,
		y: box.top + element.clientTop,
		width: element.clientWidth,
		height: element.clientHeight
	};
}
/**
* The ancestors whose overflow clips `element`. A popup that is positioned absolutely or fixed escapes every
* clipping ancestor between itself and its containing block, so those are left out; the containing block
* itself and everything outside it clip.
*/
function clippingAncestors(element, position) {
	const doc = element.ownerDocument;
	const out = [];
	let reached = position !== "fixed" && position !== "absolute";
	let node = composedParent(element);
	while (node && node.nodeType !== 9) {
		if (node.nodeType === 1) {
			const candidate = node;
			if (candidate === doc.documentElement) break;
			if (!reached && (isContainingBlock(candidate) || position === "absolute" && isPositioned(candidate))) reached = true;
			if (reached && candidate !== doc.body && isOverflowElement(candidate)) out.push(candidate);
		}
		node = composedParent(node);
	}
	return out;
}
/** The area `element` is visible in: its clipping ancestors and the viewport, in viewport pixels. `position` is how the element is (or is about to be) positioned. */
function clippingRect(element, boundary, position = getComputedStyle(element).position) {
	const doc = element.ownerDocument;
	let rect = viewportRect(doc);
	const boundaries = boundary === "clipping-ancestors" ? clippingAncestors(element, position) : isBoundaryList(boundary) ? boundary : [boundary];
	for (const item of boundaries) rect = intersectRects(rect, isDomElement(item) ? innerRect(item) : item);
	return rect;
}
function isDomElement(value) {
	return typeof value === "object" && value !== null && "nodeType" in value;
}
function isBoundaryList(value) {
	return Array.isArray(value);
}
/** An element's CSS size, falling back to its integer layout size when the two disagree (Floating UI's `getCssDimensions`). */
function cssSize(element) {
	const css = getComputedStyle(element);
	let width = Number.parseFloat(css.width) || 0;
	let height = Number.parseFloat(css.height) || 0;
	const html = element;
	const hasOffset = typeof html.offsetWidth === "number";
	const offsetWidth = hasOffset ? html.offsetWidth : width;
	const offsetHeight = hasOffset ? html.offsetHeight : height;
	if (Math.round(width) !== offsetWidth || Math.round(height) !== offsetHeight) {
		width = offsetWidth;
		height = offsetHeight;
	}
	return {
		width,
		height
	};
}
/** Whether the popup animates a property over time: `adaptiveOrigin` only matters (and only costs a measurement) then. */
function hasTransition(element) {
	const duration = getComputedStyle(element).transitionDuration;
	return duration !== "" && duration !== "0s";
}
/**
* The size `right` and `bottom` are measured against: the padding box of the popup's containing block (`clientWidth` and `clientHeight` leave
* out its borders and scrollbars, which a `right` offset does not count either), or for a popup with no containing block (fixed, or
* unpositioned on the page) the layout viewport, `documentElement.clientWidth` and `clientHeight`, which leave out the page's scrollbars.
*/
function offsetParentSize(element, block) {
	if (block !== null) return {
		width: block.clientWidth,
		height: block.clientHeight
	};
	const html = element.ownerDocument.documentElement;
	return {
		width: html.clientWidth,
		height: html.clientHeight
	};
}
/**
* Measures `anchor` and `floating` and computes where the popup goes. Writes `--available-width` and
* `--available-height` on the popup while it does (a popup styled `max-height: var(--available-height)` is laid out again
* and measured at the size it will have); the caller applies the result with `anchoredStyle`,
* `writeAnchoredVariables` and `writeAnchoredAttributes`.
*/
function measureAnchored(anchor, floating, options = {}) {
	const { strategy = "absolute", boundary = "clipping-ancestors", rtl, arrow, adaptiveOrigin = false, ...rest } = options;
	const doc = floating.ownerDocument;
	const win = doc.defaultView ?? window;
	const context = anchorElement(anchor);
	const containingBlock = containingBlockOf(floating, strategy);
	const origin = originOf(containingBlock, strategy, doc);
	const box = anchor.getBoundingClientRect();
	const anchorViewport = {
		x: box.x,
		y: box.y,
		width: box.width,
		height: box.height
	};
	const floatingClip = clippingRect(floating, boundary, strategy);
	const referenceClip = context ? clippingRect(context, "clipping-ancestors") : floatingClip;
	const arrowSize = arrow ? cssSize(arrow) : null;
	const dpr = win.devicePixelRatio || 1;
	const direction = rtl ?? getComputedStyle(floating).direction === "rtl";
	return {
		...computeAnchoredPosition({
			...rest,
			anchor: toLocal(anchorViewport, origin),
			floating: cssSize(floating),
			boundary: toLocal(floatingClip, origin),
			referenceBoundary: toLocal(referenceClip, origin),
			rtl: direction,
			arrow: arrowSize,
			floatingClientInset: {
				width: floating.offsetWidth - floating.clientWidth,
				height: floating.offsetHeight - floating.clientHeight
			},
			devicePixelRatio: dpr,
			adaptiveOrigin: adaptiveOrigin && hasTransition(floating) ? offsetParentSize(floating, containingBlock) : null,
			anchorHasNoBox: box.x === 0 && box.y === 0 && box.width === 0 && box.height === 0,
			measureFloating: (available) => {
				floating.style.setProperty("--available-width", `${available.width}px`);
				floating.style.setProperty("--available-height", `${available.height}px`);
				return cssSize(floating);
			}
		}),
		strategy,
		devicePixelRatio: dpr
	};
}
/** Rounds to a device pixel so the popup's text is not blurred by a fractional translate. */
function roundByDpr(value, dpr) {
	return Math.round(value * dpr) / dpr;
}
/** The inline style that puts the popup where `measureAnchored` placed it: a `translate` from 0,0, or `left`/`top` from the far edge when `adaptive`. */
function anchoredStyle(result, adaptive = false) {
	if (adaptive && result.origin) {
		const { sideX, sideY, x, y } = result.origin;
		return {
			position: result.strategy,
			[sideX]: roundByDpr(x, result.devicePixelRatio),
			[sideY]: roundByDpr(y, result.devicePixelRatio)
		};
	}
	const transform = `translate(${roundByDpr(result.x, result.devicePixelRatio)}px, ${roundByDpr(result.y, result.devicePixelRatio)}px)`;
	return result.devicePixelRatio >= 1.5 ? {
		position: result.strategy,
		left: 0,
		top: 0,
		transform,
		willChange: "transform"
	} : {
		position: result.strategy,
		left: 0,
		top: 0,
		transform
	};
}
/** The CSS variables a popup's styles read: the room it has, the anchor's size and the origin its scale animations grow from. */
function writeAnchoredVariables(floating, result) {
	const style = floating.style;
	style.setProperty("--available-width", `${result.availableWidth}px`);
	style.setProperty("--available-height", `${result.availableHeight}px`);
	style.setProperty("--anchor-width", `${result.anchorWidth}px`);
	style.setProperty("--anchor-height", `${result.anchorHeight}px`);
	style.setProperty("--transform-origin", result.transformOrigin);
}
/** The state attributes of a positioner, as plain attributes (React callers spread `anchoredAttributes` instead). */
function anchoredAttributes(result) {
	return result.anchorHidden ? {
		"data-side": result.dataSide,
		"data-align": result.align,
		"data-anchor-hidden": ""
	} : {
		"data-side": result.dataSide,
		"data-align": result.align
	};
}
/** Writes `anchoredAttributes` onto an element, removing `data-anchor-hidden` when the anchor is visible again. */
function writeAnchoredAttributes(floating, result) {
	floating.setAttribute("data-side", result.dataSide);
	floating.setAttribute("data-align", result.align);
	if (result.anchorHidden) floating.setAttribute("data-anchor-hidden", "");
	else floating.removeAttribute("data-anchor-hidden");
}
//#endregion
export { anchoredAttributes, anchoredStyle, measureAnchored, writeAnchoredAttributes, writeAnchoredVariables };
