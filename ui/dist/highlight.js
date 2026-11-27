import { cn } from "./utils.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/highlight.tsx
/**
* Folds one character for matching: lower case, combining accents removed ("É" → "e"). May
* change length ("ß" stays "ß", "İ" lower-cases to two units); `foldWithOrigins` keeps the map.
*/
function foldChar(ch) {
	return ch.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}
/** One user-visible character: a code point plus any combining marks after it (or a stray run of marks). */
const CHARACTER = /\P{M}\p{M}*|\p{M}+/gsu;
/**
* The folded text and, for every folded code unit, the index in `text` of the character it came
* from, plus one trailing entry for `text.length`. A hit `[a, b)` in the folded string maps back
* to `[origins[a], end of the character at b - 1)`, so ranges always cover whole characters.
*/
function foldWithOrigins(text, caseSensitive = false) {
	let folded = "";
	const starts = [];
	const ends = [];
	let at = 0;
	for (const ch of text.match(CHARACTER) ?? []) {
		const f = caseSensitive ? ch : foldChar(ch);
		for (let i = 0; i < f.length; i++) {
			starts.push(at);
			ends.push(at + ch.length);
		}
		folded += f;
		at += ch.length;
	}
	return {
		folded,
		starts,
		ends
	};
}
/** Splits a query into folded, non-empty terms: `"  Big  Café "` → `["big", "cafe"]` (as written with `caseSensitive`). */
function queryTerms(query, options = {}) {
	return foldWithOrigins(query, options.caseSensitive).folded.split(/\s+/).filter((t) => t.length > 0);
}
/**
* Sorts, clamps to `[0, length]` and merges ranges, so overlapping or touching hits become one
* mark and empty or inverted ranges disappear. `length` defaults to no upper clamp.
*/
function mergeRanges(ranges, length = Number.POSITIVE_INFINITY) {
	const clean = ranges.map((r) => ({
		start: Math.max(0, r.start),
		end: Math.min(length, r.end)
	})).filter((r) => r.end > r.start).toSorted((a, b) => a.start - b.start || b.end - a.end);
	const merged = [];
	for (const r of clean) {
		const last = merged.at(-1);
		if (last && r.start <= last.end) merged[merged.length - 1] = {
			start: last.start,
			end: Math.max(last.end, r.end)
		};
		else merged.push(r);
	}
	return merged;
}
/** A word character for `wholeWord`: a letter, a mark, a digit or an underscore, in any script. */
const WORD_CHARACTER = /[\p{L}\p{M}\p{N}_]/u;
/**
* Every hit of every term, unmerged, each tagged with its term's index (terms in query order: a string's words, or
* the words of each array entry in turn). Sorted by position. `queryRanges` merges these into marks.
*/
function queryTermRanges(text, query, options = {}) {
	const terms = typeof query === "string" ? queryTerms(query, options) : query.flatMap((q) => queryTerms(q, options));
	if (terms.length === 0 || text.length === 0) return [];
	const { folded, starts, ends } = foldWithOrigins(text, options.caseSensitive);
	const out = [];
	terms.forEach((term, index) => {
		for (let from = 0, at = folded.indexOf(term); at >= 0; from = at + term.length, at = folded.indexOf(term, from)) {
			const start = starts[at] ?? 0;
			const end = ends[at + term.length - 1] ?? text.length;
			if (options.wholeWord && (WORD_CHARACTER.test(text.slice(Math.max(0, start - 1), start)) || WORD_CHARACTER.test(text.slice(end, end + 1)))) continue;
			out.push({
				start,
				end,
				term: index
			});
		}
	});
	return out.toSorted((a, b) => a.start - b.start || b.end - a.end);
}
/**
* Every range of `text` hit by any term of `query` (a string split on whitespace, or terms you
* already split). Case- and accent-insensitive by default ("cafe" marks "Café"); `options` makes it
* case-sensitive or whole-word. Ranges point into `text`.
*/
function queryRanges(text, query, options = {}) {
	return mergeRanges(queryTermRanges(text, query, options), text.length);
}
/** Ranges from a fuzzy matcher's matched character indices: `[0, 1, 2, 5]` → `[0,3)`, `[5,6)`. */
function indexRanges(indices) {
	return mergeRanges(indices.filter((i) => Number.isInteger(i) && i >= 0).map((i) => ({
		start: i,
		end: i + 1
	})));
}
/** Cuts `text` into matched and unmatched runs; no ranges gives one unmatched run (none for ""). */
function splitRanges(text, ranges) {
	const segments = [];
	let cursor = 0;
	for (const r of mergeRanges(ranges, text.length)) {
		if (r.start > cursor) segments.push({
			text: text.slice(cursor, r.start),
			match: false
		});
		segments.push({
			text: text.slice(r.start, r.end),
			match: true
		});
		cursor = r.end;
	}
	if (cursor < text.length) segments.push({
		text: text.slice(cursor),
		match: false
	});
	return segments;
}
/**
* The default mark: bold, underlined in the primary colour, no background, readable in both themes. Inside a row a design
* language highlights in its brand colour, it takes the row's ink (`--row-ink`, `--row-tint`; unset elsewhere and on Kitora).
*/
const HIGHLIGHT_MARK_CLASS = "rounded-[2px] bg-transparent font-semibold text-[color:var(--row-ink,var(--foreground))] underline decoration-[color:var(--row-ink,color-mix(in_oklab,var(--primary)_60%,transparent))] underline-offset-2";
/** The tinted mark: an amber wash behind the run, text colour unchanged (search results, long prose). */
const HIGHLIGHT_TINT_CLASS = "rounded-[2px] bg-[color:var(--row-tint,color-mix(in_oklab,var(--color-amber-200)_70%,transparent))] px-px text-inherit dark:bg-[color:var(--row-tint,color-mix(in_oklab,var(--color-amber-400)_25%,transparent))] dark:text-[color:var(--row-ink,var(--color-amber-100))]";
/**
* The base look of each `<mark>`, before `markClassName`: `underline` ({@link HIGHLIGHT_MARK_CLASS},
* the default, for option lists and palettes), `tint` ({@link HIGHLIGHT_TINT_CLASS}, for result
* snippets), or `none` (only `markClassName`, for a kit that themes marks with its own tokens).
*/
const HIGHLIGHT_VARIANT_CLASS = {
	underline: HIGHLIGHT_MARK_CLASS,
	tint: HIGHLIGHT_TINT_CLASS,
	none: ""
};
/** The ranges a `Highlight` marks, from whichever of `ranges` / `query` / `indices` it was given. */
function highlightRanges({ text, ranges, query, indices, matchOptions }) {
	if (ranges) return mergeRanges(ranges, text.length);
	if (query !== void 0) return queryRanges(text, query, matchOptions);
	if (indices) return mergeRanges(indexRanges(indices), text.length);
	return [];
}
/** The term that hit a merged mark: the first term hit starting at the mark's start, or `-1` without a query. */
function termAt(hits, start) {
	let term = -1;
	for (const hit of hits) {
		if (hit.start > start) break;
		if (hit.start === start && (term === -1 || hit.term < term)) term = hit.term;
	}
	return term;
}
/** `text` with the matched runs wrapped in `<mark data-highlight>`. Keys are positional, so equal runs never collide. */
function Highlight({ text, ranges, query, indices, matchOptions, className, variant = "underline", markClassName, renderMatch }) {
	const segments = splitRanges(text, highlightRanges({
		text,
		ranges,
		query,
		indices,
		matchOptions
	}));
	const hits = renderMatch && !ranges && query !== void 0 ? queryTermRanges(text, query, matchOptions) : [];
	let matchIndex = 0;
	let offset = 0;
	return /* @__PURE__ */ jsx("span", {
		"data-slot": "highlight",
		className,
		children: segments.map((segment) => {
			const key = offset;
			offset += segment.text.length;
			if (!segment.match) return /* @__PURE__ */ jsx(React.Fragment, { children: segment.text }, key);
			const i = matchIndex++;
			return renderMatch ? /* @__PURE__ */ jsx(React.Fragment, { children: renderMatch(segment.text, i, termAt(hits, key)) }, key) : /* @__PURE__ */ jsx("mark", {
				"data-highlight": "",
				className: cn(HIGHLIGHT_VARIANT_CLASS[variant], markClassName) || void 0,
				children: segment.text
			}, key);
		})
	});
}
//#endregion
export { HIGHLIGHT_MARK_CLASS, HIGHLIGHT_TINT_CLASS, HIGHLIGHT_VARIANT_CLASS, Highlight, highlightRanges, indexRanges, mergeRanges, queryRanges, queryTermRanges, queryTerms, splitRanges };
