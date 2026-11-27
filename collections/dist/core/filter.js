import { isSection, section } from "./model.js";
//#region src/core/filter.ts
/** Lower case with accents stripped, so "Zürich" matches "zur". */
function normalize(text) {
	return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}
/** The query split into normalized tokens; empty means "match everything". */
function tokens(query) {
	return normalize(query).split(/\s+/).filter((t) => t !== "");
}
/** Every token appears in the label or in one of the keywords. */
function defaultMatch(item, query) {
	const wanted = tokens(query);
	if (wanted.length === 0) return true;
	const haystack = normalize([item.label, ...item.keywords ?? []].join(" "));
	return wanted.every((t) => haystack.includes(t));
}
/**
* Keeps the items that match and the ancestors of those that do; drops empty
* sections. An empty query returns the input unchanged.
*/
function filterNodes(nodes, query, match = defaultMatch) {
	const expand = /* @__PURE__ */ new Set();
	let matched = 0;
	if (tokens(query).length === 0) return {
		nodes: [...nodes],
		expand,
		matched: -1
	};
	const keep = (items) => {
		const out = [];
		for (const item of items) {
			const kids = item.children ? keep(item.children) : [];
			const self = match(item, query);
			if (self) matched++;
			if (kids.length > 0) {
				expand.add(item.id);
				out.push({
					...item,
					children: kids
				});
			} else if (self) out.push(item);
		}
		return out;
	};
	const out = [];
	for (const node of nodes) if (isSection(node)) {
		const items = keep(node.items);
		if (items.length > 0) out.push(section(node.id, node.label, items));
	} else out.push(...keep([node]));
	return {
		nodes: out,
		expand,
		matched
	};
}
/**
* Splits `label` into matched and unmatched parts for every query token (accent-insensitive).
*
* @deprecated Use `queryRanges(label, query)` from `@kitora/ui/highlight` and render the ranges
* with ui `Highlight` (or cut them with `splitRanges`), so every kit marks matches one way. One
* difference: an empty `label` gives no parts there instead of one empty unmatched part.
*/
function highlight(label, query) {
	const wanted = tokens(query);
	if (wanted.length === 0) return [{
		text: label,
		match: false
	}];
	const chars = [...label];
	const norm = chars.map((c) => normalize(c));
	const marked = chars.map(() => false);
	for (const token of wanted) for (let start = 0; start < chars.length; start++) {
		let acc = "";
		let end = start;
		while (end < chars.length && acc.length < token.length) acc += norm[end++];
		if (acc.startsWith(token)) for (let i = start; i < end; i++) marked[i] = true;
	}
	const parts = [];
	chars.forEach((c, i) => {
		const last = parts[parts.length - 1];
		if (last && last.match === marked[i]) parts[parts.length - 1] = {
			text: last.text + c,
			match: last.match
		};
		else parts.push({
			text: c,
			match: marked[i] ?? false
		});
	});
	return parts;
}
//#endregion
export { defaultMatch, filterNodes, highlight, normalize, tokens };
