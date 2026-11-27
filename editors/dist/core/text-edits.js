//#region src/core/text-edits.ts
/** The start of the line holding `offset`. */
function lineStart(value, offset) {
	return value.lastIndexOf("\n", offset - 1) + 1;
}
/** The end of the line holding `offset` (the index of its newline, or the text length). */
function lineEnd(value, offset) {
	const next = value.indexOf("\n", offset);
	return next === -1 ? value.length : next;
}
/**
* Wraps the selection in `before`/`after` (bold: `**`), or unwraps it when it is already wrapped,
* inside or just outside the selection. An empty selection inserts the pair with the caret between.
*/
function toggleWrap(state, before, after = before) {
	const { value, start, end } = state;
	const selected = value.slice(start, end);
	if (selected.length >= before.length + after.length && selected.startsWith(before) && selected.endsWith(after)) {
		const inner = selected.slice(before.length, selected.length - after.length);
		return {
			value: value.slice(0, start) + inner + value.slice(end),
			start,
			end: start + inner.length
		};
	}
	if (value.slice(start - before.length, start) === before && value.slice(end, end + after.length) === after) return {
		value: value.slice(0, start - before.length) + selected + value.slice(end + after.length),
		start: start - before.length,
		end: end - before.length
	};
	return {
		value: value.slice(0, start) + before + selected + after + value.slice(end),
		start: start + before.length,
		end: end + before.length
	};
}
/** Line prefixes that replace each other (a heading turns a quote line into a heading, not both). */
const BLOCK_PREFIX = /^(#{1,6} |> |[-*+] \[[ xX]\] |[-*+] |\d+[.)] )/;
/**
* Toggles a block prefix (`"## "`, `"> "`, `"- "`, `"1. "`, `"- [ ] "`) on every line the
* selection touches. If every line already has it, it is removed; otherwise any other block
* prefix is replaced. `"1. "` numbers the lines in order.
*/
function toggleLinePrefix(state, prefix) {
	const { value, start, end } = state;
	const from = lineStart(value, start);
	const to = lineEnd(value, end);
	const lines = value.slice(from, to).split("\n");
	const numbered = /^\d+[.)] $/.test(prefix);
	const has = (line) => numbered ? /^\d+[.)] /.test(line) : line.startsWith(prefix);
	const remove = lines.every(has);
	const next = lines.map((line, i) => {
		const bare = line.replace(BLOCK_PREFIX, "");
		if (remove) return bare;
		return (numbered ? `${i + 1}. ` : prefix) + bare;
	});
	const block = next.join("\n");
	const delta = block.length - (to - from);
	const firstDelta = next[0].length - lines[0].length;
	return {
		value: value.slice(0, from) + block + value.slice(to),
		start: Math.max(from, start + firstDelta),
		end: end + delta
	};
}
/** A list item at the start of a line: indent, marker (with an optional task box), and the rest. */
const LIST_ITEM = /^(\s*)([-*+]|\d+[.)])( \[[ xX]\])? (.*)$/;
/**
* What Enter does at the caret inside a list item: continue the list (next number, an unchecked
* box), or, on an empty item, end the list by clearing the marker. `null` means "not in a list,
* let the textarea insert a plain newline".
*/
function continueList(state) {
	const { value, start, end } = state;
	if (start !== end) return null;
	const from = lineStart(value, start);
	const line = value.slice(from, lineEnd(value, start));
	const match = LIST_ITEM.exec(line);
	if (!match) return null;
	const [, indent, marker, box, rest] = match;
	if (rest.trim() === "") return {
		value: value.slice(0, from) + value.slice(from + line.length),
		start: from,
		end: from
	};
	const numberedMarker = /^(\d+)([.)])$/.exec(marker);
	const insert = `\n${indent}${numberedMarker ? `${Number(numberedMarker[1]) + 1}${numberedMarker[2]}` : marker}${box ? " [ ]" : ""} `;
	return {
		value: value.slice(0, start) + insert + value.slice(end),
		start: start + insert.length,
		end: start + insert.length
	};
}
/** The indent Tab adds to a line (two spaces: nested markdown lists need two or more). */
const INDENT = "  ";
/** Indents (or, with `outdent`, unindents) every line the selection touches. */
function indentLines(state, outdent = false) {
	const { value, start, end } = state;
	const from = lineStart(value, start);
	const to = lineEnd(value, end);
	const lines = value.slice(from, to).split("\n");
	const next = lines.map((line) => outdent ? line.replace(/^ {1,2}|^\t/, "") : "  " + line);
	const block = next.join("\n");
	const firstDelta = next[0].length - lines[0].length;
	return {
		value: value.slice(0, from) + block + value.slice(to),
		start: Math.max(from, start + firstDelta),
		end: end + block.length - (to - from)
	};
}
/** Inserts `text` over the selection, caret after it. */
function insertText(state, text) {
	const at = state.start + text.length;
	return {
		value: state.value.slice(0, state.start) + text + state.value.slice(state.end),
		start: at,
		end: at
	};
}
/** Counts for a status bar: words, characters, and minutes to read at 230 words a minute. */
function textStats(text) {
	const words = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
	return {
		words,
		characters: text.length,
		readingMinutes: Math.max(words === 0 ? 0 : 1, Math.round(words / WORDS_PER_MINUTE))
	};
}
/** Average adult silent reading speed for prose, the figure most reading-time estimates use. */
const WORDS_PER_MINUTE = 230;
//#endregion
export { INDENT, continueList, indentLines, insertText, textStats, toggleLinePrefix, toggleWrap };
