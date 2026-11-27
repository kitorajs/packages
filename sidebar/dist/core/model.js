//#region src/core/model.ts
/** Skeleton rows a loading section shows when it does not say (three reads as "a list", more as noise). */
const DEFAULT_SKELETON_ROWS = 3;
/** Identity helper with inference: `defineNav([...])` keeps the literal shape and checks it. */
function defineNav(sections) {
	return sections;
}
/** True when the item has children to show or load. */
function hasChildren(item) {
	return (item.children?.length ?? 0) > 0 || item.lazy === true;
}
/** Calls `visit` for every item in pre-order with its section, parent and depth (1 for a section's top-level item). */
function walkNav(sections, visit) {
	const walk = (items, section, parent, depth) => {
		for (const item of items) {
			visit(item, {
				section,
				parent,
				depth
			});
			if (item.children) walk(item.children, section, item, depth + 1);
		}
	};
	for (const section of sections) walk(section.items, section, null, 1);
}
/** The item with `id`, or null. */
function findItem(sections, id) {
	let found = null;
	walkNav(sections, (item) => {
		if (found === null && item.id === id) found = item;
	});
	return found;
}
/** The section that holds item `id` (or is `id`), or null. */
function sectionOf(sections, id) {
	const direct = sections.find((s) => s.id === id);
	if (direct) return direct;
	let found = null;
	walkNav(sections, (item, at) => {
		if (found === null && item.id === id) found = at.section;
	});
	return found;
}
/** The ids of `id`'s ancestor items, outermost first (sections not included); empty for a top-level item or an unknown id. */
function ancestorIds(sections, id) {
	const path = [];
	const walk = (items) => {
		for (const item of items) {
			if (item.id === id) return true;
			if (item.children) {
				path.push(item.id);
				if (walk(item.children)) return true;
				path.pop();
			}
		}
		return false;
	};
	for (const section of sections) {
		path.length = 0;
		if (walk(section.items)) return [...path];
	}
	return [];
}
/** `items` in the order `sort` asks for (S69); the same array for `custom`. Items never visited sort after visited ones, by label. */
function sortItems(items, sort, recents = []) {
	if (sort === void 0 || sort === "custom") return items;
	const byLabel = (a, b) => a.label.localeCompare(b.label, void 0, {
		sensitivity: "base",
		numeric: true
	});
	if (sort === "alphabetical") return items.toSorted(byLabel);
	const rank = (item) => {
		const at = recents.indexOf(item.id);
		return at < 0 ? Number.POSITIVE_INFINITY : at;
	};
	return items.toSorted((a, b) => rank(a) - rank(b) || byLabel(a, b));
}
/**
* The rows of `sections` in display order: a header per labelled section, its
* visible items in pre-order, a "Show more" row past the section's limit, and
* an empty row for an empty section that has `empty` text.
*/
function flattenNav(sections, options) {
	const rows = [];
	for (const section of sections) {
		if (options.isSectionHidden?.(section.id)) continue;
		const collapsed = section.label !== "" && (section.collapsible ?? true) && (options.isSectionCollapsed?.(section.id) ?? false);
		const showingAll = options.isShowingAll?.(section.id) ?? false;
		const limit = section.limit !== void 0 && !showingAll ? section.limit : Number.POSITIVE_INFINITY;
		const shown = sortItems(section.items, section.sort, options.recents).slice(0, limit);
		const hiddenCount = section.items.length - shown.length;
		if (section.label !== "") rows.push({
			kind: "section",
			id: section.id,
			depth: 0,
			section,
			collapsed,
			hiddenCount
		});
		if (collapsed) continue;
		if (section.status === "loading") {
			for (let index = 0; index < (section.skeletonRows ?? 3); index++) rows.push({
				kind: "loading",
				id: `${section.id}::loading-${index}`,
				depth: 1,
				sectionId: section.id,
				index
			});
			continue;
		}
		if (section.status === "error") {
			rows.push({
				kind: "error",
				id: `${section.id}::error`,
				depth: 1,
				sectionId: section.id,
				text: section.error ?? ""
			});
			continue;
		}
		if (section.items.length === 0 && section.empty) rows.push({
			kind: "empty",
			id: `${section.id}::empty`,
			depth: 1,
			sectionId: section.id,
			text: section.empty,
			...section.emptyAction ? { action: section.emptyAction } : {}
		});
		const walk = (items, parentId, depth) => {
			items.forEach((item, index) => {
				const open = hasChildren(item) && options.isExpanded(item.id);
				rows.push({
					kind: "item",
					id: item.id,
					depth,
					item,
					sectionId: section.id,
					parentId,
					index,
					siblings: items.length,
					hasChildren: hasChildren(item),
					expanded: open
				});
				if (open && item.lazy && (item.children?.length ?? 0) === 0) rows.push({
					kind: "loading",
					id: `${item.id}::loading`,
					depth: depth + 1,
					sectionId: section.id,
					index: 0
				});
				else if (open && item.children) walk(item.children, item.id, depth + 1);
			});
		};
		walk(shown, null, 1);
		if (section.limit !== void 0 && section.items.length > section.limit) rows.push({
			kind: "more",
			id: `${section.id}::more`,
			depth: 1,
			sectionId: section.id,
			hidden: hiddenCount,
			showingAll
		});
	}
	return rows;
}
/** Every item id with children, in pre-order (for "expand all"). */
function parentIds(sections) {
	const out = [];
	walkNav(sections, (item) => {
		if (hasChildren(item)) out.push(item.id);
	});
	return out;
}
/** Every favourite item, in nav order (S31): the source of a Favourites section when favourites are a flag. */
function favoriteItems(sections) {
	const out = [];
	walkNav(sections, (item) => {
		if (item.favorite) out.push(item);
	});
	return out;
}
/** A copy of the nav with `update` applied to item `id` (rename, toggle favourite, new badge); unchanged when the id is unknown. */
function updateItem(sections, id, update) {
	const map = (items) => items.map((item) => item.id === id ? update(item) : item.children ? {
		...item,
		children: map(item.children)
	} : item);
	return sections.map((section) => ({
		...section,
		items: map(section.items)
	}));
}
/** The nav split into its pinned sections (S32, drawn in the sticky area above the scrolling body) and the rest, order kept. */
function splitPinned(sections) {
	return {
		pinned: sections.filter((s) => s.pinned === true),
		rest: sections.filter((s) => s.pinned !== true)
	};
}
//#endregion
export { DEFAULT_SKELETON_ROWS, ancestorIds, defineNav, favoriteItems, findItem, flattenNav, hasChildren, parentIds, sectionOf, sortItems, splitPinned, updateItem, walkNav };
