import { Fragment } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/ui/tokens.tsx
/**
* Tailwind classes per token kind, light and dark: the design language's code colours (`--dk-code-<kind>`, the theme kit's `code` slot,
* and `--dk-code-comment-style`), with Kitora's own colours as the fallbacks, so without a language (or with `kitora`) every code
* display keeps them. Exported so a host renderer, and the editors' CodeMirror highlighting, colour their tokens the same way.
*/
const TOKEN_CLASS = {
	plain: "",
	comment: "text-[color:var(--dk-code-comment,var(--color-zinc-500))] [font-style:var(--dk-code-comment-style,italic)] dark:text-[color:var(--dk-code-comment,var(--color-zinc-400))]",
	keyword: "text-[color:var(--dk-code-keyword,var(--color-violet-700))] dark:text-[color:var(--dk-code-keyword,var(--color-violet-300))]",
	string: "text-[color:var(--dk-code-string,var(--color-emerald-700))] dark:text-[color:var(--dk-code-string,var(--color-emerald-300))]",
	number: "text-[color:var(--dk-code-number,var(--color-amber-700))] dark:text-[color:var(--dk-code-number,var(--color-amber-300))]",
	function: "text-[color:var(--dk-code-function,var(--color-sky-700))] dark:text-[color:var(--dk-code-function,var(--color-sky-300))]",
	type: "text-[color:var(--dk-code-type,var(--color-teal-700))] dark:text-[color:var(--dk-code-type,var(--color-teal-300))]",
	tag: "text-[color:var(--dk-code-tag,var(--color-rose-700))] dark:text-[color:var(--dk-code-tag,var(--color-rose-300))]",
	attr: "text-[color:var(--dk-code-attr,var(--color-amber-800))] dark:text-[color:var(--dk-code-attr,var(--color-amber-200))]",
	property: "text-[color:var(--dk-code-property,var(--color-blue-800))] dark:text-[color:var(--dk-code-property,var(--color-blue-200))]",
	operator: "text-[color:var(--dk-code-operator,var(--color-zinc-500))] dark:text-[color:var(--dk-code-operator,var(--color-zinc-400))]",
	variable: "",
	punctuation: "text-[color:var(--dk-code-punctuation,var(--color-zinc-500))] dark:text-[color:var(--dk-code-punctuation,var(--color-zinc-400))]",
	inserted: "text-[color:var(--dk-code-inserted,var(--color-emerald-700))] dark:text-[color:var(--dk-code-inserted,var(--color-emerald-300))]",
	deleted: "text-[color:var(--dk-code-deleted,var(--color-rose-700))] dark:text-[color:var(--dk-code-deleted,var(--color-rose-300))]"
};
/** A highlighted word: a soft amber wash behind the token's own colour. */
const WORD_MARK_CLASS = "rounded-sm bg-amber-300/40 text-inherit dark:bg-amber-400/25";
/** `text` with every occurrence of `words` wrapped in a `<mark>` (longest word first where two overlap). */
function markWords(text, words, key) {
	const list = words.filter(Boolean).toSorted((a, b) => b.length - a.length);
	if (list.length === 0) return text;
	const pattern = new RegExp(list.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");
	const out = [];
	let at = 0;
	for (const m of text.matchAll(pattern)) {
		if (m.index > at) out.push(text.slice(at, m.index));
		out.push(/* @__PURE__ */ jsx("mark", {
			className: WORD_MARK_CLASS,
			"data-word": "",
			children: m[0]
		}, `${key}.${m.index}`));
		at = m.index + m[0].length;
	}
	if (out.length === 0) return text;
	if (at < text.length) out.push(text.slice(at));
	return out;
}
/**
* A line's tokens as React nodes: an engine's own class when a token carries one, else the kind's colour (plain text for
* uncoloured kinds), with `words` marked wherever they appear inside a token.
*/
function renderTokens(tokens, words = []) {
	return tokens.map((t, j) => {
		const className = t.className ?? TOKEN_CLASS[t.kind];
		const text = words.length === 0 ? t.text : markWords(t.text, words, String(j));
		return className ? /* @__PURE__ */ jsx("span", {
			className,
			children: text
		}, j) : /* @__PURE__ */ jsx(Fragment, { children: text }, j);
	});
}
//#endregion
export { TOKEN_CLASS, WORD_MARK_CLASS, renderTokens };
