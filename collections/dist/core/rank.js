//#region src/core/rank.ts
function score(item, query) {
	const title = item.title.toLowerCase();
	if (title.startsWith(query)) return 0;
	if (title.split(/[\s\-_/]+/).some((word) => word.startsWith(query))) return 1;
	const keywords = (item.keywords ?? []).map((k) => k.toLowerCase());
	if (keywords.some((k) => k.startsWith(query))) return 2;
	if (title.includes(query)) return 3;
	if (keywords.some((k) => k.includes(query))) return 4;
	return null;
}
/** The items matching `query`, best match first; an empty query keeps every item in order. */
function rankItems(items, query, limit = Number.POSITIVE_INFINITY) {
	const q = query.trim().toLowerCase();
	if (q === "") return items.slice(0, limit);
	return items.map((item, index) => ({
		item,
		index,
		score: score(item, q)
	})).filter((row) => row.score !== null).toSorted((a, b) => a.score - b.score || a.index - b.index).slice(0, limit).map((row) => row.item);
}
//#endregion
export { rankItems };
