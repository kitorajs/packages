import { matchLabel } from "../core/filter.js";
//#region src/keyboard/palette.ts
/** Separator of the path detail. */
const PALETTE_PATH_SEPARATOR = " › ";
/** Every navigable item (with an href, not disabled) as a palette entry, in nav order. */
function sidebarPaletteItems(sections) {
	const out = [];
	const walk = (items, trail) => {
		for (const item of items) {
			if (item.href !== void 0 && !item.disabled) out.push({
				id: item.id,
				label: item.label,
				detail: trail.join(PALETTE_PATH_SEPARATOR),
				keywords: trail,
				item
			});
			if (item.children) walk(item.children, [...trail, item.label]);
		}
	};
	for (const section of sections) walk(section.items, section.label ? [section.label] : []);
	return out;
}
/** A palette provider over the nav: `nav` is read on every query, so it always lists the current items. */
function sidebarPaletteProvider(nav, navigate, options = {}) {
	const limit = options.limit ?? 50;
	return {
		id: options.id ?? "sidebar",
		title: options.title ?? "Go to…",
		prefix: options.prefix ?? "@",
		placeholder: options.placeholder ?? "Go to a page in the sidebar",
		items(query) {
			return sidebarPaletteItems(nav()).filter((e) => query.trim() === "" || matchLabel(e.label, query) !== null || matchLabel(e.detail, query) !== null).slice(0, limit).map((e) => ({
				id: e.id,
				label: e.label,
				detail: e.detail || void 0,
				keywords: e.keywords,
				run: () => navigate(e.item)
			}));
		}
	};
}
//#endregion
export { PALETTE_PATH_SEPARATOR, sidebarPaletteItems, sidebarPaletteProvider };
