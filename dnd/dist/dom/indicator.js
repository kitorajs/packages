import { hasDom } from "./env.js";
import { INDICATOR_ATTR } from "./styles.js";
import { supportsPopover } from "./preview.js";
//#region src/dom/indicator.ts
/** How an indicator was placed: the closed set, for demos and tests. */
const INDICATOR_METHODS = ["anchor", "measured"];
/** Line thickness in px; the line is centred on the edge. */
const INDICATOR_THICKNESS = 2;
/** True when CSS Anchor Positioning is available (feature detection, D132). */
function supportsAnchorPositioning() {
	return hasDom() && typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("anchor-name: --dnd-probe");
}
let anchorSeq = 0;
/** The line's box for the measured path: the target edge for `before` / `after` (mirrored under RTL on x), the whole box for `inside`. */
function indicatorBox(rect, position, axis, direction) {
	if (position === "inside") return rect;
	const half = 1;
	if (axis === "y") {
		const edge = position === "before" ? rect.top : rect.top + rect.height;
		return {
			left: rect.left,
			top: edge - half,
			width: rect.width,
			height: 2
		};
	}
	return {
		left: ((direction === "rtl" ? position === "after" : position === "before") ? rect.left : rect.left + rect.width) - half,
		top: rect.top,
		width: 2,
		height: rect.height
	};
}
/** The anchored CSS for one placement: `anchor()` insets on the target, centred on its edge with a negative margin. */
function anchoredInsets(position, axis, direction) {
	const half = `-1px`;
	if (position === "inside") return {
		top: "anchor(top)",
		left: "anchor(left)",
		width: "anchor-size(width)",
		height: "anchor-size(height)"
	};
	if (axis === "y") return {
		top: position === "before" ? "anchor(top)" : "anchor(bottom)",
		left: "anchor(left)",
		width: "anchor-size(width)",
		height: `2px`,
		marginTop: half
	};
	return {
		left: (direction === "rtl" ? position === "after" : position === "before") ? "anchor(left)" : "anchor(right)",
		top: "anchor(top)",
		height: "anchor-size(height)",
		width: `2px`,
		marginLeft: half
	};
}
/** Creates the (hidden) indicator; see the file header. */
function createDropIndicator(options = {}) {
	const doc = options.doc ?? document;
	const method = options.anchor !== false && supportsAnchorPositioning() ? "anchor" : "measured";
	const anchorName = `--dnd-anchor-${anchorSeq++}`;
	const el = doc.createElement("div");
	el.setAttribute(INDICATOR_ATTR, method);
	el.setAttribute("aria-hidden", "true");
	const s = el.style;
	s.position = "fixed";
	s.inset = "auto";
	s.margin = "0";
	s.padding = "0";
	s.border = "0";
	s.pointerEvents = "none";
	s.display = "none";
	doc.body.append(el);
	const topLayer = supportsPopover();
	if (topLayer) el.popover = "manual";
	else s.zIndex = "var(--dnd-layer-preview, var(--overlay-layer-tooltip, 110))";
	let anchored = null;
	const release = () => {
		if (anchored) anchored.el.style.anchorName = anchored.previous;
		anchored = null;
	};
	const open = () => {
		s.display = "block";
		if (topLayer && !el.matches(":popover-open")) el.showPopover();
	};
	return {
		element: el,
		method,
		show(target) {
			el.dataset.position = target.position;
			s.inset = "auto";
			s.width = "";
			s.height = "";
			s.margin = "0";
			if (method === "anchor" && target.el instanceof HTMLElement) {
				if (anchored?.el !== target.el) {
					release();
					anchored = {
						el: target.el,
						previous: target.el.style.anchorName
					};
					target.el.style.anchorName = anchorName;
				}
				s.positionAnchor = anchorName;
				Object.assign(s, anchoredInsets(target.position, target.axis, target.direction));
			} else {
				const box = indicatorBox(target.rect, target.position, target.axis, target.direction);
				s.left = `${box.left}px`;
				s.top = `${box.top}px`;
				s.width = `${box.width}px`;
				s.height = `${box.height}px`;
			}
			open();
		},
		hide() {
			release();
			s.display = "none";
			if (topLayer && el.matches(":popover-open")) el.hidePopover();
		},
		destroy() {
			this.hide();
			el.remove();
		}
	};
}
//#endregion
export { INDICATOR_METHODS, INDICATOR_THICKNESS, createDropIndicator, indicatorBox, supportsAnchorPositioning };
