import { DRAGGABLE_ATTR, DROPPABLE_ATTR, hasDom } from "./env.js";
import { OVER_ATTR, PLACEHOLDER_ATTR, PRESSING_ATTR, PREVIEW_ATTR, SOURCE_STATE_ATTR } from "./styles.js";
//#region src/dom/preview.ts
/** The fallback stacking value when the Popover API is missing: above the overlay kit's tooltip band. */
const PREVIEW_FALLBACK_Z = "var(--dnd-layer-preview, var(--overlay-layer-tooltip, 110))";
/** Attributes the kit sets on live elements; a clone must not carry them, or it would register as a second draggable. */
const KIT_ATTRS = [
	DRAGGABLE_ATTR,
	DROPPABLE_ATTR,
	SOURCE_STATE_ATTR,
	OVER_ATTR,
	PRESSING_ATTR,
	PLACEHOLDER_ATTR
];
/**
* Inherited text properties copied from the source onto the clone: the clone
* leaves its list (a `text-[13px]` on the `ul`, a `dir`), so without them it
* would render in the body's font and size.
*/
const INHERITED_TEXT = [
	"fontFamily",
	"fontSize",
	"fontWeight",
	"fontStyle",
	"lineHeight",
	"letterSpacing",
	"color",
	"direction"
];
/** Elements whose clone would load or play a second copy (an iframe would fetch its document again). */
const HEAVY_SELECTOR = "iframe, video, audio, object, embed";
/** True when the Popover API is available, so the preview can join the top layer (D131). */
function supportsPopover() {
	return hasDom() && typeof HTMLElement.prototype.showPopover === "function";
}
function boxFor(el) {
	if (el instanceof HTMLElement) return {
		width: el.offsetWidth,
		height: el.offsetHeight
	};
	const r = el.getBoundingClientRect();
	return {
		width: r.width,
		height: r.height
	};
}
/**
* A copy of `el` that is safe to show twice: no ids (duplicates break labels
* and axe), no kit markers, iframes and media replaced by empty boxes of the
* same size, hidden from assistive tech and inert.
*/
function clonePreview(el) {
	const clone = el.cloneNode(true);
	if (!(clone instanceof Element)) throw new Error("dnd: the preview clone is not an element");
	const all = [clone, ...clone.querySelectorAll("*")];
	for (const node of all) {
		node.removeAttribute("id");
		for (const attr of KIT_ATTRS) node.removeAttribute(attr);
	}
	const originals = el.querySelectorAll(HEAVY_SELECTOR);
	clone.querySelectorAll(HEAVY_SELECTOR).forEach((heavy, i) => {
		const original = originals[i];
		const box = el.ownerDocument.createElement("div");
		const size = original ? boxFor(original) : {
			width: 0,
			height: 0
		};
		box.style.width = `${size.width}px`;
		box.style.height = `${size.height}px`;
		box.style.background = "color-mix(in srgb, currentColor 8%, transparent)";
		heavy.replaceWith(box);
	});
	clone.setAttribute("aria-hidden", "true");
	if (clone instanceof HTMLElement) {
		clone.inert = true;
		const size = boxFor(el);
		clone.style.width = `${size.width}px`;
		clone.style.height = `${size.height}px`;
		clone.style.margin = "0";
		clone.style.boxSizing = "border-box";
		const computed = getComputedStyle(el);
		for (const prop of INHERITED_TEXT) clone.style[prop] = computed[prop];
		if (el instanceof HTMLTableRowElement) keepColumns(el, clone);
	}
	return clone;
}
/**
* A table row out of its table (D45): laid out as a fixed table of its own,
* each cell at the width it had, so the preview keeps the columns instead of
* shrinking every cell to its content.
*/
function keepColumns(row, clone) {
	clone.style.display = "table";
	clone.style.tableLayout = "fixed";
	clone.style.borderCollapse = "collapse";
	const cells = row.cells;
	const copies = clone.children;
	for (let i = 0; i < cells.length; i++) {
		const cell = cells[i];
		const copy = copies[i];
		if (cell && copy instanceof HTMLElement) {
			copy.style.width = `${cell.offsetWidth}px`;
			copy.style.boxSizing = "border-box";
		}
	}
}
function transformFor(offset, scale) {
	const translate = `translate3d(${offset.x}px, ${offset.y}px, 0)`;
	return scale === 1 ? translate : `${translate} scale(${scale})`;
}
/** Creates the preview on top of `source`'s box `origin`; see the file header. */
function createPreview(source, origin, content, options = {}) {
	const doc = source.ownerDocument;
	const scale = content.kind === "clone" ? options.scale ?? 1 : 1;
	const wrapper = doc.createElement("div");
	wrapper.setAttribute(PREVIEW_ATTR, content.kind);
	wrapper.setAttribute("aria-hidden", "true");
	const s = wrapper.style;
	s.position = "fixed";
	s.inset = "auto";
	s.left = `${origin.left}px`;
	s.top = `${origin.top}px`;
	s.margin = "0";
	s.padding = "0";
	s.border = "0";
	s.background = "transparent";
	s.overflow = "visible";
	s.pointerEvents = "none";
	s.transformOrigin = "0 0";
	s.willChange = "transform";
	let cleanup = void 0;
	if (content.kind === "clone") wrapper.append(clonePreview(source));
	doc.body.append(wrapper);
	if (content.kind === "custom") cleanup = content.render(wrapper, content.source);
	const topLayer = options.topLayer !== false && supportsPopover();
	if (topLayer) {
		wrapper.popover = "manual";
		wrapper.showPopover();
	} else s.zIndex = PREVIEW_FALLBACK_Z;
	let offset = {
		x: 0,
		y: 0
	};
	s.transform = transformFor(offset, scale);
	let running = null;
	return {
		element: wrapper,
		topLayer,
		moveBy(next) {
			offset = next;
			s.transform = transformFor(offset, scale);
		},
		rect() {
			const size = content.kind === "clone" ? {
				width: origin.width,
				height: origin.height
			} : {
				width: wrapper.offsetWidth,
				height: wrapper.offsetHeight
			};
			return {
				left: origin.left + offset.x,
				top: origin.top + offset.y,
				width: size.width,
				height: size.height
			};
		},
		flyTo(rect, timing) {
			const to = {
				x: rect.left - origin.left,
				y: rect.top - origin.top
			};
			if (typeof wrapper.animate !== "function" || timing.duration <= 0) {
				this.moveBy(to);
				return Promise.resolve();
			}
			running = wrapper.animate([{ transform: transformFor(offset, scale) }, { transform: transformFor(to, scale) }], {
				duration: timing.duration,
				easing: timing.easing,
				fill: "forwards"
			});
			offset = to;
			return running.finished.then(() => void 0, () => void 0);
		},
		remove() {
			running?.cancel();
			if (typeof cleanup === "function") cleanup();
			if (topLayer && wrapper.matches(":popover-open")) wrapper.hidePopover();
			wrapper.remove();
		}
	};
}
//#endregion
export { PREVIEW_FALLBACK_Z, clonePreview, createPreview, supportsPopover };
