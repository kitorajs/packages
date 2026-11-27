//#region src/core/notation.ts
/** What a line can be marked as. */
const LINE_MARKS = [
	"added",
	"removed",
	"highlight",
	"focus",
	"error",
	"warning"
];
const NOTATION_MARK = {
	"++": "added",
	"--": "removed",
	highlight: "highlight",
	hl: "highlight",
	focus: "focus",
	error: "error",
	warning: "warning"
};
/** One `[!code …]` at the end of a line, inside a comment of any of the supported syntaxes (several may follow one another). */
const NOTATION_TAIL = /\s*(?:\/\/|#|--|\/\*|<!--)\s*((?:\[!code [^\]]+\]\s*)+)(?:\*\/|-->)?\s*$/;
const NOTATION_ITEM = /\[!code ([^\]]+)\]/g;
/** The marks and words one notation comment asks for. */
function parseItems(list) {
	return [...list.matchAll(NOTATION_ITEM)].flatMap((m) => {
		const body = (m[1] ?? "").trim();
		if (body.startsWith("word:")) {
			const [, word = "", count] = body.split(":");
			return word ? [{
				word,
				count: Number(count) || 1
			}] : [];
		}
		const [name = "", count] = body.split(":");
		const mark = NOTATION_MARK[name];
		return mark ? [{
			mark,
			count: Number(count) || 1
		}] : [];
	});
}
/** Reads Shiki-style `[!code …]` comments out of `code`: the code without them, and the marks and words per line. */
function parseCodeNotation(code) {
	const source = code.split("\n");
	const lines = [];
	const marks = [];
	const words = [];
	/** Marks waiting for the lines below a notation-only line, or for the rest of a counted range. */
	let pending = [];
	for (const raw of source) {
		const tail = NOTATION_TAIL.exec(raw);
		const items = tail ? parseItems(tail[1] ?? "") : [];
		const text = tail && items.length > 0 ? raw.slice(0, tail.index) : raw;
		if (items.length > 0 && text.trim() === "") {
			pending.push(...items.map((i) => ({
				...i,
				left: i.count
			})));
			continue;
		}
		const here = [...pending, ...items.map((i) => ({
			...i,
			left: i.count
		}))];
		lines.push(text);
		marks.push([...new Set(here.flatMap((i) => i.mark ? [i.mark] : []))]);
		words.push([...new Set(here.flatMap((i) => i.word ? [i.word] : []))]);
		pending = here.map((i) => ({
			...i,
			left: i.left - 1
		})).filter((i) => i.left > 0);
	}
	return {
		code: lines.join("\n"),
		marks,
		words
	};
}
//#endregion
export { LINE_MARKS, parseCodeNotation };
