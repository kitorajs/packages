//#region src/core/filter.ts
/** Case- and accent-insensitive comparison form of a string (same length rules as `toLowerCase` for Latin text). */
function fold(text) {
	return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}
/**
* The spans of `label` matched by `query`: a contiguous substring match first;
* otherwise each whitespace-separated word of the query must match somewhere.
* Null when the label does not match.
*/
function matchLabel(label, query) {
	const q = fold(query.trim());
	if (q === "") return [];
	const folded = fold(label);
	const hay = folded.length === label.length ? folded : label.toLowerCase();
	const at = hay.indexOf(q);
	if (at >= 0) return [{
		start: at,
		end: at + q.length
	}];
	const words = q.split(/\s+/).filter(Boolean);
	if (words.length < 2) return null;
	const ranges = [];
	for (const word of words) {
		const i = hay.indexOf(word);
		if (i < 0) return null;
		ranges.push({
			start: i,
			end: i + word.length
		});
	}
	return ranges.toSorted((a, b) => a.start - b.start);
}
/** True when the filter keeps everything (no query text and no predicate). */
function isEmptyFilter(filter) {
	return (filter.query ?? "").trim() === "" && filter.predicate === void 0;
}
/** The nav filtered by `filter`; see the file header. With an empty filter the nav comes back unchanged. */
function filterNav(sections, filter) {
	const ranges = /* @__PURE__ */ new Map();
	const open = /* @__PURE__ */ new Set();
	if (isEmptyFilter(filter)) return {
		sections,
		ranges,
		open,
		count: 0
	};
	const query = filter.query ?? "";
	let count = 0;
	const keep = (items) => items.flatMap((item) => {
		const kids = item.children ? keep(item.children) : [];
		const hit = matchLabel(item.label, query);
		const passes = hit !== null && (filter.predicate?.(item) ?? true);
		if (passes) {
			count++;
			if (hit.length > 0) ranges.set(item.id, hit);
		}
		if (kids.length > 0) open.add(item.id);
		if (!passes && kids.length === 0) return [];
		return [{
			...item,
			children: kids.length > 0 ? kids : passes ? item.children : []
		}];
	});
	return {
		sections: sections.flatMap((section) => {
			const items = keep(section.items);
			return items.length > 0 ? [{
				...section,
				items,
				limit: void 0
			}] : [];
		}),
		ranges,
		open,
		count
	};
}
//#endregion
export { filterNav, isEmptyFilter, matchLabel };
