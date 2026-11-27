import { composedParent, hasDom } from "./env.js";
import "./styles.js";
//#region src/dom/measure.ts
const SCROLLABLE_OVERFLOW = /(auto|scroll|overlay)/;
/** True when `el` can scroll its own content (overflow auto / scroll / overlay on either axis). */
function isScrollContainer(el) {
	const s = getComputedStyle(el);
	return SCROLLABLE_OVERFLOW.test(s.overflowX + s.overflowY);
}
/** The document's scroller: `document.scrollingElement`, else the root element. */
function documentScroller() {
	return document.scrollingElement ?? document.documentElement;
}
/**
* The scroll containers that move `el` when they scroll, innermost first,
* ending with the document scroller unless a fixed ancestor detaches it.
* `unstable` is true when a sticky element sits on the way.
*/
function scrollChain(el) {
	const scrollers = [];
	let unstable = false;
	const root = documentScroller();
	for (let node = el; node; node = composedParent(node)) {
		if (node === root || node === document.body) break;
		const position = getComputedStyle(node).position;
		if (position === "sticky") unstable = true;
		if (node !== el && isScrollContainer(node)) scrollers.push(node);
		if (position === "fixed") return {
			scrollers,
			unstable
		};
	}
	scrollers.push(root);
	return {
		scrollers,
		unstable
	};
}
/** A plain-object copy of a DOMRect, so cached rects never alias a live object. */
function toRect(r) {
	return {
		left: r.left,
		top: r.top,
		width: r.width,
		height: r.height
	};
}
/**
* Rendered size over layout size (D87): 1 normally, 0.5 under an ancestor's
* `transform: scale(0.5)` or `zoom`. Pointer deltas are viewport pixels, so a
* preview positioned in the element's own coordinates divides by this.
* Elements without a layout box (SVG) report 1.
*/
function scaleOf(el) {
	if (!(el instanceof HTMLElement) || el.offsetWidth === 0) return 1;
	const rendered = el.getBoundingClientRect().width;
	return rendered > 0 ? rendered / el.offsetWidth : 1;
}
/** A viewport-pixel offset converted to the element's own pixels (D87): divide by its scale. */
function localOffset(offset, scale) {
	return scale > 0 && scale !== 1 ? {
		x: offset.x / scale,
		y: offset.y / scale
	} : offset;
}
/** How far outside the viewport, as a share of its size, an element still counts as "near" and is measured (D101). */
const LAZY_MARGIN = "50%";
const NO_OFFSET = {
	x: 0,
	y: 0
};
/**
* The `translate` the kit drew `el` at, in its own px: only elements the kit
* shifts (siblings) or moves (the source) are read, through the computed
* style so a running transition reports where it is now.
*/
function presentationOffset(el) {
	if (!el.hasAttribute("data-dnd-shifting") && !el.hasAttribute("data-dnd-source")) return NO_OFFSET;
	const view = el.ownerDocument.defaultView;
	const value = view ? view.getComputedStyle(el).translate : "";
	if (!value || value === "none") return NO_OFFSET;
	const [x = "0", y = "0"] = value.split(/\s+/);
	const px = (v) => v.endsWith("px") ? Number.parseFloat(v) || 0 : 0;
	return {
		x: px(x),
		y: px(y)
	};
}
/** The measurer (see the file header). Safe to create on a server: it then never measures. */
function createMeasurer(options = {}) {
	const cache = /* @__PURE__ */ new Map();
	/** Elements the IntersectionObserver last reported as far away; absent = near or unknown (measure). */
	const far = /* @__PURE__ */ new Set();
	const watched = /* @__PURE__ */ new Set();
	let reads = 0;
	let active = false;
	/** The current generation skips far elements. */
	let skipFar = true;
	const io = options.lazy !== false && hasDom() && typeof IntersectionObserver !== "undefined" ? new IntersectionObserver((entries) => {
		for (const entry of entries) if (entry.isIntersecting) {
			if (far.delete(entry.target) && active) options.onStale?.(entry.target);
		} else far.add(entry.target);
	}, { rootMargin: "50%" }) : null;
	/** Elements whose first ResizeObserver report (sent on observe) has been seen; reset per drag, since observing again re-sends it. */
	let sized = /* @__PURE__ */ new WeakSet();
	const ro = hasDom() && typeof ResizeObserver !== "undefined" ? new ResizeObserver((entries) => {
		for (const entry of entries) {
			if (!sized.has(entry.target)) {
				sized.add(entry.target);
				continue;
			}
			if (cache.delete(entry.target) && active) options.onStale?.(entry.target);
		}
	}) : null;
	const read = (el) => {
		reads++;
		if (active) ro?.observe(el);
		const chain = scrollChain(el);
		const scale = scaleOf(el);
		const drawn = toRect(el.getBoundingClientRect());
		const off = presentationOffset(el);
		return {
			rect: off.x === 0 && off.y === 0 ? drawn : {
				...drawn,
				left: drawn.left - off.x * scale,
				top: drawn.top - off.y * scale
			},
			chain: chain.scrollers.map((s) => ({
				el: s,
				left: s.scrollLeft,
				top: s.scrollTop
			})),
			unstable: chain.unstable,
			scale
		};
	};
	const corrected = (m) => {
		let dx = 0;
		let dy = 0;
		for (const s of m.chain) {
			dx += s.el.scrollLeft - s.left;
			dy += s.el.scrollTop - s.top;
		}
		return dx === 0 && dy === 0 ? m.rect : {
			left: m.rect.left - dx,
			top: m.rect.top - dy,
			width: m.rect.width,
			height: m.rect.height
		};
	};
	return {
		watch(el) {
			watched.add(el);
			io?.observe(el);
			return () => {
				watched.delete(el);
				io?.unobserve(el);
				ro?.unobserve(el);
				far.delete(el);
				cache.delete(el);
			};
		},
		begin(generation) {
			skipFar = generation?.lazy !== false;
			cache.clear();
			reads = 0;
			active = true;
			sized = /* @__PURE__ */ new WeakSet();
		},
		end() {
			active = false;
			cache.clear();
			ro?.disconnect();
		},
		rectOf(el) {
			if (!el.isConnected) return null;
			const cached = cache.get(el);
			if (cached && !cached.unstable) return corrected(cached);
			if (!cached && skipFar && far.has(el)) return null;
			const m = read(el);
			if (active) cache.set(el, m);
			return m.rect;
		},
		scaleFor: (el) => cache.get(el)?.scale ?? 1,
		invalidate() {
			cache.clear();
		},
		get reads() {
			return reads;
		},
		destroy() {
			io?.disconnect();
			ro?.disconnect();
			cache.clear();
			watched.clear();
			far.clear();
		}
	};
}
//#endregion
export { LAZY_MARGIN, createMeasurer, documentScroller, isScrollContainer, localOffset, presentationOffset, scaleOf, scrollChain, toRect };
