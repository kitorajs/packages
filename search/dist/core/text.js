//#region src/core/text.ts
/**
* Lower-cases and strips combining accents one source character at a time, so
* the folded string has the SAME length as the input and indexes line up.
* (Characters whose fold changes length, e.g. "ß" → "ss", keep their original form.)
*/
function fold(text) {
	let out = "";
	for (const ch of text) {
		const folded = ch.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
		out += folded.length === ch.length ? folded : ch.toLowerCase().length === ch.length ? ch.toLowerCase() : ch;
	}
	return out;
}
/**
* Splits a query into folded, non-empty terms ("  Big  Café " → ["big", "cafe"]). The kit's own
* matcher (`createSearch`) still uses it internally.
*
* @deprecated Use `queryTerms` from `@kitora/ui/highlight` (same name and result; it also folds
* characters whose lower case changes length).
*/
function queryTerms(query) {
	return fold(query).split(/\s+/).filter((term) => term.length > 0);
}
/**
* Every range in `text` hit by any term, sorted and merged so overlapping hits become one range.
*
* @deprecated Use `queryRanges(text, terms)` from `@kitora/ui/highlight`: same `{ start, end }`
* ranges into the original text, and it accepts the raw query string as well as split terms.
*/
function matchRanges(text, terms) {
	if (terms.length === 0 || text.length === 0) return [];
	const haystack = fold(text);
	const ranges = [];
	for (const term of terms) {
		let from = 0;
		for (;;) {
			const at = haystack.indexOf(term, from);
			if (at < 0) break;
			ranges.push({
				start: at,
				end: at + term.length
			});
			from = at + term.length;
		}
	}
	const merged = [];
	for (const range of ranges.toSorted((a, b) => a.start - b.start || b.end - a.end)) {
		const last = merged.at(-1);
		if (last && range.start <= last.end) merged[merged.length - 1] = {
			start: last.start,
			end: Math.max(last.end, range.end)
		};
		else merged.push(range);
	}
	return merged;
}
/**
* Cuts `text` into matched and unmatched segments for a query; no query gives one unmatched segment.
*
* @deprecated Render ui `<Highlight text={text} query={query} />` from `@kitora/ui/highlight`, or
* cut the segments yourself with `splitRanges(text, queryRanges(text, query))` from the same module.
*/
function highlight(text, query) {
	const ranges = matchRanges(text, typeof query === "string" ? queryTerms(query) : query);
	if (ranges.length === 0) return text.length > 0 ? [{
		text,
		match: false
	}] : [];
	const segments = [];
	let cursor = 0;
	for (const range of ranges) {
		if (range.start > cursor) segments.push({
			text: text.slice(cursor, range.start),
			match: false
		});
		segments.push({
			text: text.slice(range.start, range.end),
			match: true
		});
		cursor = range.end;
	}
	if (cursor < text.length) segments.push({
		text: text.slice(cursor),
		match: false
	});
	return segments;
}
//#endregion
export { fold, highlight, matchRanges, queryTerms };
