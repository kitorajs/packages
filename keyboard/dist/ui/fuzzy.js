//#region src/ui/fuzzy.ts
/** Points per matched character, plus the bonuses below; the gap penalty keeps scattered matches low. */
const SCORE = {
	match: 1,
	wordStart: 8,
	run: 5,
	first: 6,
	gap: -.5
};
function isWordStart(text, index) {
	if (index === 0) return true;
	const before = text[index - 1] ?? "";
	const here = text[index] ?? "";
	return /[\s._\-/:]/.test(before) || before === before.toLowerCase() && here !== here.toLowerCase();
}
/**
* Matches `query` against `text`, case-insensitive. Each query character
* prefers the next word start where it occurs, else the next occurrence.
* `null` when the text does not contain the query's characters in order.
*/
function fuzzyMatch(query, text) {
	const needle = query.trim().toLowerCase();
	if (needle.length === 0) return {
		score: 0,
		indices: []
	};
	const hay = text.toLowerCase();
	const indices = [];
	let from = 0;
	let score = 0;
	for (const char of needle) {
		if (char === " ") continue;
		let at = hay.indexOf(char, from);
		if (at < 0) return null;
		const previous = indices.at(-1);
		if (previous === void 0 || at !== previous + 1) {
			for (let probe = at; probe >= 0 && probe < hay.length; probe = hay.indexOf(char, probe + 1)) if (isWordStart(text, probe)) {
				at = probe;
				break;
			}
		}
		score += SCORE.match;
		if (isWordStart(text, at)) score += SCORE.wordStart;
		if (previous !== void 0 && at === previous + 1) score += SCORE.run;
		if (previous !== void 0) score += SCORE.gap * Math.max(0, at - previous - 1);
		if (indices.length === 0 && at === 0) score += SCORE.first;
		indices.push(at);
		from = at + 1;
	}
	return {
		score,
		indices
	};
}
/**
* Splits `text` into plain and matched parts for rendering a highlight.
*
* @deprecated Pass the fuzzy matcher's indices to ui `<Highlight text={text} indices={indices} />`
* from `@kitora/ui/highlight`, or cut the parts with `splitRanges(text, indexRanges(indices))`.
*/
function highlightParts(text, indices) {
	const marked = new Set(indices);
	const parts = [];
	for (let index = 0; index < text.length; index++) {
		const match = marked.has(index);
		const last = parts.at(-1);
		if (last && last.match === match) last.text += text[index] ?? "";
		else parts.push({
			text: text[index] ?? "",
			match
		});
	}
	return parts;
}
//#endregion
export { fuzzyMatch, highlightParts };
