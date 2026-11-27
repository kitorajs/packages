import { slugifyHeading } from "../core/toc.js";
//#region src/dom/toc.ts
/** The headings a contents list reads by default: second- and third-level headings (the page's `h1` is its title, not a section). */
const DEFAULT_TOC_SELECTOR = "h2, h3";
/** Opts a heading out of every table of contents: `<h2 data-toc-ignore>`. */
const TOC_IGNORE_ATTRIBUTE = "data-toc-ignore";
/** The level of a heading element: `h3` → 3, `aria-level` for a `role="heading"`, else 2. */
function levelOf(el) {
	const tag = /^H([1-6])$/.exec(el.tagName);
	if (tag?.[1]) return Number(tag[1]);
	const aria = Number(el.getAttribute("aria-level"));
	return Number.isInteger(aria) && aria > 0 ? aria : 2;
}
/**
* The headings under `container` matching `selector`, in document order. A heading without an id is given one from its text (deduplicated with a
* `-2`, `-3` suffix) so its link has a target; pass `assignIds: false` to skip those headings instead. Headings marked `data-toc-ignore` are skipped.
* The label is the heading's `data-toc-label` when set (a shorter name for the list), else its text.
*/
function collectHeadings(container, selector = DEFAULT_TOC_SELECTOR, assignIds = true) {
	const headings = [];
	const elements = [];
	const taken = /* @__PURE__ */ new Set();
	for (const el of container.querySelectorAll(selector)) {
		if (el.hasAttribute("data-toc-ignore")) continue;
		const label = (el.getAttribute("data-toc-label") ?? el.textContent ?? "").trim();
		if (!el.id) {
			if (!assignIds) continue;
			const base = slugifyHeading(label) || "section";
			let id = base;
			for (let n = 2; taken.has(id) || el.ownerDocument.getElementById(id); n++) id = `${base}-${n}`;
			el.id = id;
		}
		taken.add(el.id);
		headings.push({
			id: el.id,
			label,
			level: levelOf(el)
		});
		elements.push(el);
	}
	return {
		headings,
		elements
	};
}
/** Default height of the reading band, as a fraction of the scroll area. */
const DEFAULT_TOC_BAND = .35;
/**
* Observes `elements` and reports every heading's position (`above`, `in` or `below` the reading band) whenever one changes. Returns the stop
* function. Where IntersectionObserver is missing (an old engine, a test DOM), it reports nothing and the list simply shows no active entry.
*/
function observeHeadings(elements, onChange, options = {}) {
	if (typeof IntersectionObserver === "undefined" || elements.length === 0) return () => {};
	const { root = null, offset = 0, band = DEFAULT_TOC_BAND } = options;
	const positions = /* @__PURE__ */ new Map();
	const bottomInset = `${-Math.round((1 - band) * 100)}%`;
	const observer = new IntersectionObserver((entries) => {
		for (const entry of entries) {
			const id = entry.target.id;
			if (entry.isIntersecting) positions.set(id, "in");
			else {
				const top = entry.rootBounds?.top ?? offset;
				positions.set(id, entry.boundingClientRect.top < top ? "above" : "below");
			}
		}
		onChange(new Map(positions));
	}, {
		root,
		rootMargin: `${-offset}px 0px ${bottomInset} 0px`,
		threshold: 0
	});
	for (const el of elements) observer.observe(el);
	return () => observer.disconnect();
}
/** Whether the reader asked for less motion; a smooth scroll becomes a jump then. */
function prefersReducedMotion() {
	return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
/**
* Scrolls `id`'s heading to the top of its scroll area (smoothly unless the reader prefers reduced motion) and moves focus to it without a second
* scroll, as following an in-page link does, so the next Tab continues from the section. A heading that is not focusable gets `tabindex="-1"`.
* Given `root` (the scrolling box the headings live in), only that box scrolls: the page around it stays where it is. Without one the heading
* is scrolled into view, which moves every scrolling ancestor, the window included. Returns false when there is no such element.
*/
function scrollToHeading(doc, id, smooth = true, root = null) {
	const el = doc.getElementById(id);
	if (!el) return false;
	const behavior = smooth && !prefersReducedMotion() ? "smooth" : "auto";
	if (root && root.contains(el)) root.scrollTo?.({
		top: root.scrollTop + el.getBoundingClientRect().top - root.getBoundingClientRect().top,
		behavior
	});
	else el.scrollIntoView?.({
		behavior,
		block: "start"
	});
	if (el.tabIndex < 0 && !el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
	el.focus({ preventScroll: true });
	return true;
}
//#endregion
export { DEFAULT_TOC_BAND, DEFAULT_TOC_SELECTOR, TOC_IGNORE_ATTRIBUTE, collectHeadings, observeHeadings, prefersReducedMotion, scrollToHeading };
