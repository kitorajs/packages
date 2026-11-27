import { rankItems } from "./rank.js";
//#region src/core/mention.ts
/**
* The mention the caret is in, or null. A trigger counts only at the start of the text or after whitespace or an opening bracket (so an email
* address's `@` does not open the list), and the query runs from it to the caret with no whitespace in between. Of several triggers, the one
* nearest the caret wins.
*/
function mentionAt(text, caret, triggers) {
	const before = text.slice(0, caret);
	let best = null;
	for (const trigger of triggers) {
		if (trigger === "") continue;
		const index = before.lastIndexOf(trigger);
		if (index < 0) continue;
		const prev = index === 0 ? "" : before.charAt(index - 1);
		if (prev !== "" && !/[\s([{]/u.test(prev)) continue;
		const query = before.slice(index + trigger.length);
		if (/\s/u.test(query)) continue;
		if (!best || index > best.start) best = {
			trigger,
			query,
			start: index,
			end: caret
		};
	}
	return best;
}
/** Replaces the mention `match` covers with `insert` plus a trailing space, and returns the new text and where the caret goes (after the space). */
function replaceMention(text, match, insert) {
	const after = text.slice(match.end);
	const glue = /^\s/u.test(after) ? "" : " ";
	return {
		text: text.slice(0, match.start) + insert + glue + after,
		caret: match.start + insert.length + 1
	};
}
/** The items to offer for `query`, best match first, through the shared ranking (label as the title, keywords as keywords). */
function rankMentionItems(items, query, limit) {
	return rankItems(items.map((item) => ({
		title: item.label,
		keywords: item.keywords,
		item
	})), query, limit).map((row) => row.item);
}
//#endregion
export { mentionAt, rankMentionItems, replaceMention };
