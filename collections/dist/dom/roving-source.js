import { scrollToReveal } from "../core/virtual.js";
//#region src/dom/roving-source.ts
/**
* `items` is the roving order; `rowOf(i)` is item `i`'s position among all the
* rendered rows (headers and status rows count), which is what scrolling needs;
* `rowHeight` is the fixed row height in px the virtual window counts in.
*/
function indexSource(scroller, items, rowOf, rowHeight) {
	return {
		count: () => items.length,
		elementAt: (i) => {
			const el = scroller?.querySelector(`[data-index="${i}"]`);
			return el instanceof HTMLElement ? el : null;
		},
		mounted: () => {
			const out = [];
			scroller?.querySelectorAll("[data-index]").forEach((el) => {
				if (el instanceof HTMLElement) out.push([Number(el.dataset.index), el]);
			});
			return out;
		},
		indexOf: (el) => {
			const item = el.closest("[data-index]");
			return item && scroller?.contains(item) ? Number(item.getAttribute("data-index")) : -1;
		},
		isDisabled: (i) => items[i]?.item.disabled === true,
		labelAt: (i) => items[i]?.item.label ?? "",
		idAt: (i) => items[i]?.item.id,
		indexOfId: (id) => items.findIndex((r) => r.item.id === id),
		reveal: (i) => {
			if (!scroller || i < 0 || i >= items.length) return;
			const top = scrollToReveal(rowOf(i), rowHeight, scroller.scrollTop, scroller.clientHeight);
			if (top !== null) scroller.scrollTop = top;
		}
	};
}
//#endregion
export { indexSource };
