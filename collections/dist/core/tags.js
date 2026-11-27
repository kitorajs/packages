//#region src/core/tags.ts
/** Characters that commit a tag while typing or in pasted text (default comma, newline and tab). */
const DEFAULT_TAG_DELIMITERS = [
	",",
	"\n",
	"	"
];
/** Splits text on the delimiters: every complete piece, and the unfinished tail left in the input. */
function splitTags(text, delimiters = DEFAULT_TAG_DELIMITERS) {
	let pieces = [text];
	for (const d of delimiters) pieces = pieces.flatMap((p) => p.split(d));
	const rest = pieces.pop() ?? "";
	return {
		pieces: pieces.map((p) => p.trim()).filter((p) => p !== ""),
		rest
	};
}
/** Adds `candidates` to `tags` under the rules; returns the new list and what was rejected. */
function addTags(tags, candidates, rules = {}) {
	const out = [...tags];
	const rejected = [];
	for (const raw of candidates) {
		const tag = raw.trim();
		if (tag === "") continue;
		const dup = (rules.unique ?? true) && out.some((t) => t.toLowerCase() === tag.toLowerCase());
		const full = rules.max !== void 0 && out.length >= rules.max;
		if (dup || full || rules.validate && !rules.validate(tag)) rejected.push(tag);
		else out.push(tag);
	}
	return {
		tags: out,
		rejected
	};
}
//#endregion
export { DEFAULT_TAG_DELIMITERS, addTags, splitTags };
