"use client";
import { resolveLanguage } from "../core/languages.js";
import { parseLineRanges } from "../core/lines.js";
import { parseCodeNotation } from "../core/notation.js";
import { useControllableState } from "./controllable.js";
import { useHighlight } from "./highlight.js";
import { useMemo } from "react";
//#region src/react/code.ts
/** A code block's state without markup: the resolved language, the highlighted lines, the marked line numbers and wrap. Use it to draw a code block of your own. */
function useCodeBlock({ code: source, language, fileName, tokenize, tokens, highlight, added, removed, focus, errors, warnings, words, notation = false, startLine = 1, lineNumbers, wrap, defaultWrap = false, onWrapChange }) {
	const read = useMemo(() => notation ? parseCodeNotation(source) : null, [notation, source]);
	const code = read ? read.code : source;
	const lang = resolveLanguage(language ?? fileName);
	const own = useMemo(() => tokens ? { highlight: () => tokens } : tokenize ? { highlight: tokenize } : void 0, [tokens, tokenize]);
	const { lines, exact } = useHighlight(code, lang, own);
	const marks = useMemo(() => {
		const out = /* @__PURE__ */ new Map();
		const add = (n, mark) => {
			const set = out.get(n) ?? /* @__PURE__ */ new Set();
			set.add(mark);
			out.set(n, set);
		};
		const ranges = [
			["highlight", highlight],
			["added", added],
			["removed", removed],
			["focus", focus],
			["error", errors],
			["warning", warnings]
		];
		for (const [mark, spec] of ranges) for (const n of parseLineRanges(spec)) add(n, mark);
		read?.marks.forEach((list, i) => {
			for (const mark of list) add(startLine + i, mark);
		});
		return out;
	}, [
		highlight,
		added,
		removed,
		focus,
		errors,
		warnings,
		read,
		startLine
	]);
	const marked = useMemo(() => new Set([...marks].filter(([, set]) => set.has("highlight")).map(([n]) => n)), [marks]);
	const wordsOf = useMemo(() => {
		const base = words ?? [];
		return (n) => {
			const own = read?.words[n - startLine] ?? [];
			return own.length === 0 ? base : [...base, ...own];
		};
	}, [
		words,
		read,
		startLine
	]);
	const focusing = useMemo(() => [...marks.values()].some((set) => set.has("focus")), [marks]);
	const signs = useMemo(() => [...marks.values()].some((set) => set.has("added") || set.has("removed")), [marks]);
	const [wrapped, setWrap] = useControllableState({
		value: wrap,
		defaultValue: defaultWrap,
		onChange: onWrapChange
	});
	return {
		code,
		language: lang,
		lines,
		exact,
		marked,
		marks,
		wordsOf,
		focusing,
		signs,
		startLine,
		lineNumbers: lineNumbers ?? lines.length > 1,
		gutterChars: String(startLine + lines.length - 1).length,
		wrap: wrapped,
		setWrap
	};
}
//#endregion
export { useCodeBlock };
