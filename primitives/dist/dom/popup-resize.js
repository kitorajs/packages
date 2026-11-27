import { physicalSide } from "../core/placement-geometry.js";
import { runAfterAnimations } from "./animation.js";
//#region src/dom/popup-resize.ts
/** The CSS size of `element`: its computed `width` and `height`, or its offset size when the two disagree (a transform, an unattached element). */
function getCssDimensions(element) {
	const css = element.ownerDocument.defaultView?.getComputedStyle(element);
	let width = Number.parseFloat(css?.width ?? "") || 0;
	let height = Number.parseFloat(css?.height ?? "") || 0;
	if (Math.round(width) !== element.offsetWidth || Math.round(height) !== element.offsetHeight) {
		width = element.offsetWidth;
		height = element.offsetHeight;
	}
	return {
		width,
		height
	};
}
const NOOP = () => {};
function setStyle(element, property, value) {
	const original = element.style.getPropertyValue(property);
	element.style.setProperty(property, value);
	return () => element.style.setProperty(property, original);
}
function setStyles(element, styles) {
	const restores = Object.entries(styles).map(([property, value]) => setStyle(element, property, value));
	return () => {
		for (const restore of restores) restore();
	};
}
function setPopupSize(popup, size) {
	popup.style.setProperty("--popup-width", size === "auto" ? "auto" : `${size.width}px`);
	popup.style.setProperty("--popup-height", size === "auto" ? "auto" : `${size.height}px`);
}
function setPositionerSize(positioner, size) {
	positioner.style.setProperty("--positioner-width", size === "max-content" ? "max-content" : `${size.width}px`);
	positioner.style.setProperty("--positioner-height", size === "max-content" ? "max-content" : `${size.height}px`);
}
/** What pins a popup to the edge facing its anchor while the positioner around it changes size (only the `top` and `left` sides need it). */
function anchoringStyles(side, rtl) {
	const physical = physicalSide(side, rtl);
	if (physical === "top") return {
		position: "absolute",
		bottom: "0",
		left: "0"
	};
	if (physical === "left") return {
		position: "absolute",
		top: "0",
		right: "0"
	};
	return {};
}
/** Creates a popup resizer with no committed size. */
function createPopupResizer() {
	/** The size the last measurement settled on, so the next content change knows what it came from. */
	let committed = null;
	/** The size the popup had according to the observer, in case no measurement was committed yet. */
	let live = null;
	let initial = true;
	return {
		reset() {
			committed = null;
			live = null;
			initial = true;
		},
		run({ popup, positioner }, { side, rtl, onMeasureLayout, onMeasureLayoutComplete }) {
			if (typeof ResizeObserver !== "function") return NOOP;
			const restoreAnchoring = setStyles(popup, anchoringStyles(side, rtl));
			const observer = new ResizeObserver((entries) => {
				const box = entries[0]?.borderBoxSize?.[0];
				if (box) live = {
					width: Math.ceil(box.inlineSize),
					height: Math.ceil(box.blockSize)
				};
			});
			observer.observe(popup);
			setPopupSize(popup, "auto");
			const restorePosition = setStyle(popup, "position", "static");
			const restoreTransform = setStyle(popup, "transform", "none");
			const restoreScale = setStyle(popup, "scale", "1");
			const restoreAvailable = setStyles(positioner, {
				"--available-width": "max-content",
				"--available-height": "max-content"
			});
			const restoreMeasuring = () => {
				restorePosition();
				restoreTransform();
				restoreAvailable();
			};
			onMeasureLayout?.();
			const disconnect = () => {
				observer.disconnect();
				restoreAnchoring();
			};
			if (initial || committed === null) {
				setPositionerSize(positioner, "max-content");
				const size = getCssDimensions(popup);
				committed = size;
				setPositionerSize(positioner, size);
				restoreMeasuring();
				restoreScale();
				onMeasureLayoutComplete?.(null, size);
				initial = false;
				return disconnect;
			}
			setPopupSize(popup, "auto");
			setPositionerSize(positioner, "max-content");
			const previous = committed ?? live;
			const next = getCssDimensions(popup);
			committed = next;
			if (!previous) {
				setPositionerSize(positioner, next);
				restoreMeasuring();
				restoreScale();
				onMeasureLayoutComplete?.(null, next);
				return disconnect;
			}
			setPopupSize(popup, previous);
			restoreMeasuring();
			restoreScale();
			onMeasureLayoutComplete?.(previous, next);
			setPositionerSize(positioner, next);
			let cancelAnimations = NOOP;
			const frame = requestAnimationFrame(() => {
				setPopupSize(popup, next);
				cancelAnimations = runAfterAnimations(popup, () => setPopupSize(popup, "auto"));
			});
			return () => {
				cancelAnimationFrame(frame);
				cancelAnimations();
				disconnect();
			};
		}
	};
}
//#endregion
export { createPopupResizer, getCssDimensions };
