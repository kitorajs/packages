import { findItem, walkNav } from "./model.js";
import "./state.js";
//#region src/core/derived.ts
/** Joins a derived section's id and the source item's id. */
const DERIVED_ID_SEPARATOR = "::";
/** The source item id of a derived row id (`favorites::api` → `api`); the id itself when it is not derived. */
function sourceIdOf(id) {
	const at = id.indexOf("::");
	return at < 0 ? id : id.slice(at + 2);
}
/** A copy of `item` and its subtree with every id prefixed by `sectionId`. */
function prefixed(item, sectionId) {
	return {
		...item,
		id: `${sectionId}::${item.id}`,
		...item.children ? { children: item.children.map((c) => prefixed(c, sectionId)) } : {}
	};
}
/**
* The Favourites section (S31): every item flagged `favorite`, in nav order,
* a starred folder with its subtree (S34). A favourite inside a starred
* folder is listed once, under the folder.
*/
function favoritesSection(sections, options) {
	const items = [];
	const covered = /* @__PURE__ */ new Set();
	walkNav(sections, (item, at) => {
		if (!item.favorite || at.parent !== null && covered.has(at.parent.id)) {
			if (at.parent !== null && covered.has(at.parent.id)) covered.add(item.id);
			return;
		}
		covered.add(item.id);
		items.push(prefixed(item, options.id));
	});
	return {
		id: options.id,
		label: options.label,
		items,
		sortable: false,
		nestable: false,
		...options.empty ? { empty: options.empty } : {},
		...options.limit ? { limit: options.limit } : {}
	};
}
/**
* The Recents section (S33): the items of `recents` (newest first, the store's
* `recents`) that still exist, without their children, capped at `limit`
* (default {@link RECENTS_MAX}).
*/
function recentsSection(sections, recents, options) {
	const items = recents.map((id) => findItem(sections, sourceIdOf(id))).filter((item) => item !== null && item.href !== void 0).slice(0, options.limit ?? 8).map((item) => ({
		...item,
		id: `${options.id}::${item.id}`,
		children: void 0
	}));
	return {
		id: options.id,
		label: options.label,
		items,
		sortable: false,
		nestable: false,
		...options.empty ? { empty: options.empty } : {}
	};
}
//#endregion
export { DERIVED_ID_SEPARATOR, favoritesSection, recentsSection, sourceIdOf };
