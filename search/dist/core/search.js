import { fold, queryTerms } from "./text.js";
//#region src/core/search.ts
/** How well one term matched one value. Exact word > word prefix > anywhere. */
const MATCH_SCORE = {
	exactWord: 4,
	wordPrefix: 3,
	substring: 1,
	startBonus: 1
};
/** The default scorer: exact word > word prefix > anywhere, plus a bonus at the start of the value. */
const defaultTermScorer = (value, term) => {
	if (value.indexOf(term) < 0) return 0;
	let best = MATCH_SCORE.substring;
	for (const word of value.split(/[^\p{L}\p{N}]+/u)) if (word === term) best = Math.max(best, MATCH_SCORE.exactWord);
	else if (word.startsWith(term)) best = Math.max(best, MATCH_SCORE.wordPrefix);
	return value.startsWith(term) ? best + MATCH_SCORE.startBonus : best;
};
function values(raw) {
	if (raw === void 0) return [];
	return typeof raw === "string" ? [raw] : raw;
}
/**
* Ranks `items` against `query`. Every term must match some field (AND), so
* adding a word narrows the list. Ties keep input order. An empty query keeps
* every item in input order with score 0.
*/
function rank(items, query, fields, options = {}) {
	const termScore = options.score ?? defaultTermScorer;
	const terms = queryTerms(query);
	if (terms.length === 0) return items.map((item) => ({
		item,
		score: 0,
		fields: []
	}));
	const hits = [];
	items.forEach((item, index) => {
		const folded = fields.map((field) => ({
			field,
			texts: values(field.get(item)).map(fold)
		}));
		const perField = /* @__PURE__ */ new Map();
		let total = 0;
		for (const term of terms) {
			let best = 0;
			for (const { field, texts } of folded) {
				const weight = field.weight ?? 1;
				for (const text of texts) {
					const score = termScore(text, term) * weight;
					if (score > 0) perField.set(field.key, Math.max(perField.get(field.key) ?? 0, score));
					best = Math.max(best, score);
				}
			}
			if (best === 0) return;
			total += best;
		}
		const matched = [...perField.entries()].toSorted((a, b) => b[1] - a[1]).map(([key]) => key);
		hits.push({
			hit: {
				item,
				score: total,
				fields: matched
			},
			index
		});
	});
	return hits.toSorted((a, b) => b.hit.score - a.hit.score || a.index - b.index).map(({ hit }) => hit);
}
/** The default source: `rank` over an in-memory list. */
function localSearch(items, fields, options = {}) {
	return (query) => rank(items, query, fields, options);
}
/** Wraps items a server already ranked as hits (score by position, best first), for a custom `SearchSource`. */
function toHits(items, fields = []) {
	return items.map((item, index) => ({
		item,
		score: items.length - index,
		fields
	}));
}
function matchesFacet(item, facet, chosen) {
	if (!chosen || chosen.length === 0) return true;
	return values(facet.get(item)).some((value) => chosen.includes(value));
}
/** The items that pass every facet selection, optionally ignoring one facet (for its own counts). */
function applyFacets(items, facets, selection, ignore) {
	return items.filter((item) => facets.every((facet) => facet.id === ignore || matchesFacet(item, facet, selection[facet.id])));
}
function orderValues(counts, order) {
	if (order === "label") return counts.toSorted((a, b) => a.value.localeCompare(b.value));
	if (order && typeof order !== "string") {
		const rankOf = (value) => {
			const at = order.indexOf(value);
			return at < 0 ? order.length : at;
		};
		return counts.toSorted((a, b) => rankOf(a.value) - rankOf(b.value) || a.value.localeCompare(b.value));
	}
	return counts.toSorted((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}
/**
* Disjunctive facet counts: each facet is counted over the items that pass the
* OTHER facets' selections. Selected values always appear, even at count 0.
*/
function facetCounts(items, facets, selection) {
	return facets.map((facet) => {
		const pool = applyFacets(items, facets, selection, facet.id);
		const counts = /* @__PURE__ */ new Map();
		for (const item of pool) for (const value of new Set(values(facet.get(item)))) counts.set(value, (counts.get(value) ?? 0) + 1);
		const chosen = selection[facet.id] ?? [];
		for (const value of chosen) if (!counts.has(value)) counts.set(value, 0);
		const list = [...counts.entries()].map(([value, count]) => ({
			value,
			count,
			selected: chosen.includes(value)
		}));
		return {
			id: facet.id,
			label: facet.label,
			values: orderValues(list, facet.order)
		};
	});
}
/** Toggles one value in a selection, dropping the facet key when it empties. */
function toggleFacet(selection, facetId, value) {
	const current = selection[facetId] ?? [];
	const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
	const rest = Object.fromEntries(Object.entries(selection).filter(([id]) => id !== facetId));
	return next.length > 0 ? {
		...rest,
		[facetId]: next
	} : rest;
}
/** Number of selected values across every facet (for a "Filters (3)" label). */
function selectionSize(selection) {
	return Object.values(selection).reduce((sum, list) => sum + list.length, 0);
}
/** Sorts hits by an option; relevance (no `compare`) keeps the ranked order. Stable. */
function sortHits(hits, option) {
	const compare = option?.compare;
	if (!compare) return hits;
	return hits.map((hit, index) => ({
		hit,
		index
	})).toSorted((a, b) => compare(a.hit.item, b.hit.item) || a.index - b.index).map(({ hit }) => hit);
}
/**
* Groups hits by `groupOf`, groups ordered by `order` (unknown groups after, by
* their best hit) and each cut to `limit`. Hits keep their ranked order inside a group.
*/
function groupHits(hits, groupOf, options = {}) {
	const groups = /* @__PURE__ */ new Map();
	for (const hit of hits) {
		const id = groupOf(hit.item);
		const list = groups.get(id);
		if (list) list.push(hit);
		else groups.set(id, [hit]);
	}
	const order = options.order ?? [];
	const rankOf = (id) => {
		const at = order.indexOf(id);
		return at < 0 ? order.length : at;
	};
	const firstSeen = [...groups.keys()];
	return firstSeen.toSorted((a, b) => rankOf(a) - rankOf(b) || firstSeen.indexOf(a) - firstSeen.indexOf(b)).map((id) => {
		const list = groups.get(id) ?? [];
		return {
			id,
			hits: options.limit === void 0 ? list : list.slice(0, options.limit),
			total: list.length
		};
	});
}
/** Slices one page. An out-of-range page clamps to the nearest real one, so a shrinking list never shows an empty page. */
function paginate(list, page, pageSize) {
	const size = Math.max(1, Math.floor(pageSize));
	const pageCount = Math.max(1, Math.ceil(list.length / size));
	const current = Math.min(pageCount, Math.max(1, Math.floor(page)));
	const start = (current - 1) * size;
	const items = list.slice(start, start + size);
	return {
		items,
		page: current,
		pageCount,
		pageSize: size,
		total: list.length,
		from: items.length ? start + 1 : 0,
		to: start + items.length
	};
}
/**
* Page numbers to show: first, last, and `siblings` either side of the
* current page, with "gap" where pages are skipped. A gap never hides just
* one page (it shows the page instead), so the strip stays the same width.
*/
function pageWindow(page, pageCount, siblings = 1) {
	const slots = siblings * 2 + 5;
	const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
	if (pageCount <= slots) return range(1, pageCount);
	if (page - siblings <= 3) return [
		...range(1, slots - 2),
		"gap",
		pageCount
	];
	if (page + siblings >= pageCount - 2) return [
		1,
		"gap",
		...range(pageCount - (slots - 3), pageCount)
	];
	return [
		1,
		"gap",
		...range(page - siblings, page + siblings),
		"gap",
		pageCount
	];
}
/** rank → facets → sort → paginate in one call, the shape a results page renders. */
function runSearch(items, request, setup) {
	const facets = setup.facets ?? [];
	const selection = request.selection ?? {};
	const ranked = rank(items, request.query, setup.fields, setup.rank);
	const counts = facetCounts(ranked, facets.map((facet) => ({
		...facet,
		get: (hit) => facet.get(hit.item)
	})), selection);
	const sorted = sortHits(ranked.filter((hit) => facets.every((facet) => matchesFacet(hit.item, facet, selection[facet.id]))), setup.sorts?.find((option) => option.id === request.sort));
	return {
		page: paginate(sorted, request.page ?? 1, request.pageSize ?? 10),
		facets: counts,
		hits: sorted
	};
}
//#endregion
export { MATCH_SCORE, applyFacets, defaultTermScorer, facetCounts, groupHits, localSearch, pageWindow, paginate, rank, runSearch, selectionSize, sortHits, toHits, toggleFacet };
