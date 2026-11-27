import { isFocusableElementNode } from "./node-type.js";
//#region src/dom/positioner.ts
/** Popover default: below, centred, a 4px gap (the `@/components/ui/popover` look). */
const DEFAULT_PLACEMENT = {
	side: "bottom",
	align: "center",
	sideOffset: 4
};
/** The state attribute on a positioner while its anchor is clipped away (Base UI writes it from Floating UI's `hide`; `useAnchored` writes it from `computeAnchoredPosition`). */
const ANCHOR_HIDDEN_ATTRIBUTE = "data-anchor-hidden";
/**
* The default engine: Base UI's Positioner (Floating UI inside) does the
* placement; this only relays its `data-anchor-hidden` state.
*/
const floatingUiPositioner = {
	name: "floating-ui",
	supports: () => true,
	floatingStyle: () => null,
	position(_anchor, floating, _placement, onAnchorHidden) {
		let last = null;
		const report = () => {
			const hidden = floating.hasAttribute(ANCHOR_HIDDEN_ATTRIBUTE);
			if (hidden === last) return;
			last = hidden;
			onAnchorHidden(hidden);
		};
		report();
		const observer = new MutationObserver(report);
		observer.observe(floating, {
			attributes: true,
			attributeFilter: [ANCHOR_HIDDEN_ATTRIBUTE]
		});
		return () => observer.disconnect();
	}
};
/** `position-area` per side and alignment (physical, so it matches Floating UI's sides). */
const POSITION_AREA = {
	bottom: {
		start: "bottom span-right",
		center: "bottom center",
		end: "bottom span-left"
	},
	top: {
		start: "top span-right",
		center: "top center",
		end: "top span-left"
	},
	right: {
		start: "right span-bottom",
		center: "right center",
		end: "right span-top"
	},
	left: {
		start: "left span-bottom",
		center: "left center",
		end: "left span-top"
	}
};
const GAP_MARGIN = {
	bottom: "marginTop",
	top: "marginBottom",
	right: "marginLeft",
	left: "marginRight"
};
/** The CSS properties the engine sets imperatively (React's `CSSProperties` has no anchor-positioning keys yet). */
const ANCHOR_NAME = "anchor-name";
const FLOATING_PROPS = [
	"position-anchor",
	"position-area",
	"position-try-fallbacks",
	"position-visibility"
];
/** True when the browser implements the parts of CSS anchor positioning this engine relies on. */
function supportsCssAnchorPositioning() {
	return typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("anchor-name: --a") && CSS.supports("position-area: bottom center") && CSS.supports("position-try-fallbacks: flip-block");
}
let anchorSeq = 0;
/**
* EXPERIMENTAL engine (D4): CSS anchor positioning. The browser places the
* popup (`position-area`), flips it when it does not fit
* (`position-try-fallbacks`) and follows the anchor every frame with no
* script, which is the whole appeal for moving anchors (O36). Hidden-anchor
* detection uses an IntersectionObserver on the anchor, so `whenAnchorHidden`
* behaves as with the default engine. Limits: no shift-into-view on the
* alignment axis (only flips), and an anchor inside a different containing
* block than the popup is invisible to CSS; that is why it is opt-in.
*/
const cssAnchorPositioner = {
	name: "css-anchor",
	supports: supportsCssAnchorPositioning,
	floatingStyle: (placement) => ({
		position: "fixed",
		top: "auto",
		left: "auto",
		right: "auto",
		bottom: "auto",
		transform: "none",
		[GAP_MARGIN[placement.side]]: placement.sideOffset
	}),
	position(anchor, floating, placement, onAnchorHidden) {
		anchorSeq += 1;
		const name = `--overlay-anchor-${anchorSeq}`;
		const anchorStyle = isFocusableElementNode(anchor) ? anchor.style : null;
		const previousName = anchorStyle?.getPropertyValue(ANCHOR_NAME) ?? "";
		anchorStyle?.setProperty(ANCHOR_NAME, previousName ? `${previousName}, ${name}` : name);
		floating.style.setProperty("position-anchor", name);
		floating.style.setProperty("position-area", POSITION_AREA[placement.side][placement.align]);
		floating.style.setProperty("position-try-fallbacks", "flip-block, flip-inline");
		floating.style.setProperty("position-visibility", "always");
		let last = null;
		const observer = new IntersectionObserver((records) => {
			const record = records[records.length - 1];
			if (!record) return;
			const hidden = !record.isIntersecting;
			if (hidden === last) return;
			last = hidden;
			onAnchorHidden(hidden);
		});
		observer.observe(anchor);
		return () => {
			observer.disconnect();
			if (previousName) anchorStyle?.setProperty(ANCHOR_NAME, previousName);
			else anchorStyle?.removeProperty(ANCHOR_NAME);
			for (const prop of FLOATING_PROPS) floating.style.removeProperty(prop);
		};
	}
};
/** The engine a surface actually runs: the requested one when the browser supports it, else the default. */
function effectivePositioner(requested) {
	return requested.supports() ? requested : floatingUiPositioner;
}
//#endregion
export { ANCHOR_HIDDEN_ATTRIBUTE, DEFAULT_PLACEMENT, cssAnchorPositioner, effectivePositioner, floatingUiPositioner, supportsCssAnchorPositioning };
