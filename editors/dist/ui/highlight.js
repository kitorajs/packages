"use client";
import { languageFromName } from "../core/language.js";
import { EDITORS_LANGUAGE, seamLanguage, tokenClassName } from "../core/highlight-classes.js";
import { builtinHighlighter, highlightNow } from "@kitora/display/core";
import { useMemo } from "react";
import { HighlighterProvider, useHighlight, useHighlighter } from "@kitora/display/react";
import { cn } from "@kitora/ui/utils";
import { jsx } from "react/jsx-runtime";
//#region src/ui/highlight.tsx
/**
* The token palette for highlight.js class names (the code editor's CodeMirror tags, the rich-text code block, and any
* `ClassNameHighlighter`), as descendant selectors on a code container. Each class reads the same design-language
* variable as its token kind in the display kit's `TOKEN_CLASS` (`--dk-code-<kind>`, the theme kit's `code` slot) with
* the same fallbacks, so the code editor, a read-only block and every other code display look alike in every language.
*/
const CODE_TOKEN_CLASS = /* @__PURE__ */ cn("[&_.hljs-comment]:[font-style:var(--dk-code-comment-style,italic)] [&_.hljs-quote]:[font-style:var(--dk-code-comment-style,italic)] [&_.hljs-section]:font-semibold [&_.hljs-emphasis]:italic [&_.hljs-strong]:font-semibold [&_.hljs-link]:underline", "[&_.hljs-comment]:text-[color:var(--dk-code-comment,var(--color-zinc-500))] [&_.hljs-quote]:text-[color:var(--dk-code-comment,var(--color-zinc-500))] [&_.hljs-keyword]:text-[color:var(--dk-code-keyword,var(--color-violet-700))] [&_.hljs-selector-tag]:text-[color:var(--dk-code-keyword,var(--color-violet-700))] [&_.hljs-meta]:text-[color:var(--dk-code-keyword,var(--color-violet-700))]", "[&_.hljs-section]:text-[color:var(--dk-code-keyword,var(--color-violet-700))] [&_.hljs-built_in]:text-[color:var(--dk-code-type,var(--color-teal-700))] [&_.hljs-type]:text-[color:var(--dk-code-type,var(--color-teal-700))] [&_.hljs-variable]:text-[color:var(--dk-code-type,var(--color-teal-700))] [&_.hljs-string]:text-[color:var(--dk-code-string,var(--color-emerald-700))]", "[&_.hljs-regexp]:text-[color:var(--dk-code-string,var(--color-emerald-700))] [&_.hljs-symbol]:text-[color:var(--dk-code-string,var(--color-emerald-700))] [&_.hljs-number]:text-[color:var(--dk-code-number,var(--color-amber-700))] [&_.hljs-literal]:text-[color:var(--dk-code-number,var(--color-amber-700))] [&_.hljs-attr]:text-[color:var(--dk-code-attr,var(--color-amber-800))]", "[&_.hljs-attribute]:text-[color:var(--dk-code-attr,var(--color-amber-800))] [&_.hljs-property]:text-[color:var(--dk-code-property,var(--color-blue-800))] [&_.hljs-title]:text-[color:var(--dk-code-function,var(--color-sky-700))] [&_.hljs-name]:text-[color:var(--dk-code-tag,var(--color-rose-700))] [&_.hljs-tag]:text-[color:var(--dk-code-tag,var(--color-rose-700))]", "[&_.hljs-operator]:text-[color:var(--dk-code-operator,var(--color-zinc-500))] [&_.hljs-punctuation]:text-[color:var(--dk-code-punctuation,var(--color-zinc-500))] [&_.hljs-bullet]:text-[color:var(--dk-code-punctuation,var(--color-zinc-500))] [&_.hljs-addition]:text-[color:var(--dk-code-inserted,var(--color-emerald-700))] [&_.hljs-deletion]:text-[color:var(--dk-code-deleted,var(--color-rose-700))]", "dark:[&_.hljs-comment]:text-[color:var(--dk-code-comment,var(--color-zinc-400))] dark:[&_.hljs-quote]:text-[color:var(--dk-code-comment,var(--color-zinc-400))] dark:[&_.hljs-keyword]:text-[color:var(--dk-code-keyword,var(--color-violet-300))] dark:[&_.hljs-selector-tag]:text-[color:var(--dk-code-keyword,var(--color-violet-300))] dark:[&_.hljs-meta]:text-[color:var(--dk-code-keyword,var(--color-violet-300))]", "dark:[&_.hljs-section]:text-[color:var(--dk-code-keyword,var(--color-violet-300))] dark:[&_.hljs-built_in]:text-[color:var(--dk-code-type,var(--color-teal-300))] dark:[&_.hljs-type]:text-[color:var(--dk-code-type,var(--color-teal-300))] dark:[&_.hljs-variable]:text-[color:var(--dk-code-type,var(--color-teal-300))] dark:[&_.hljs-string]:text-[color:var(--dk-code-string,var(--color-emerald-300))]", "dark:[&_.hljs-regexp]:text-[color:var(--dk-code-string,var(--color-emerald-300))] dark:[&_.hljs-symbol]:text-[color:var(--dk-code-string,var(--color-emerald-300))] dark:[&_.hljs-number]:text-[color:var(--dk-code-number,var(--color-amber-300))] dark:[&_.hljs-literal]:text-[color:var(--dk-code-number,var(--color-amber-300))] dark:[&_.hljs-attr]:text-[color:var(--dk-code-attr,var(--color-amber-200))]", "dark:[&_.hljs-attribute]:text-[color:var(--dk-code-attr,var(--color-amber-200))] dark:[&_.hljs-property]:text-[color:var(--dk-code-property,var(--color-blue-200))] dark:[&_.hljs-title]:text-[color:var(--dk-code-function,var(--color-sky-300))] dark:[&_.hljs-name]:text-[color:var(--dk-code-tag,var(--color-rose-300))] dark:[&_.hljs-tag]:text-[color:var(--dk-code-tag,var(--color-rose-300))]", "dark:[&_.hljs-operator]:text-[color:var(--dk-code-operator,var(--color-zinc-400))] dark:[&_.hljs-punctuation]:text-[color:var(--dk-code-punctuation,var(--color-zinc-400))] dark:[&_.hljs-bullet]:text-[color:var(--dk-code-punctuation,var(--color-zinc-400))] dark:[&_.hljs-addition]:text-[color:var(--dk-code-inserted,var(--color-emerald-300))] dark:[&_.hljs-deletion]:text-[color:var(--dk-code-deleted,var(--color-rose-300))]");
/** The look of every code surface: mono 12px on a muted panel. */
const CODE_SURFACE_CLASS = "rounded-md border border-border bg-muted/50 font-mono text-[12px] leading-[1.6]";
/** Tokens as React spans. No HTML strings involved. */
function renderHighlightTokens(tokens) {
	return tokens.map((token, index) => token.className === null ? token.text : /* @__PURE__ */ jsx("span", {
		className: token.className,
		children: token.text
	}, index));
}
/** Splits flat class-named tokens into the seam's lines (a token spanning lines is cut, its class kept on each piece). */
function toLines(tokens) {
	const lines = [[]];
	for (const token of tokens) token.text.split("\n").forEach((part, i) => {
		if (i > 0) lines.push([]);
		if (part) lines[lines.length - 1]?.push(token.className === null ? {
			kind: "plain",
			text: part
		} : {
			kind: "plain",
			text: part,
			className: token.className
		});
	});
	if (lines.length > 1 && lines.at(-1)?.length === 0) lines.pop();
	return lines;
}
/** An original function highlighter as the seam's `Highlighter` (for a `HighlighterProvider`, or any kit's code display). */
function classNameHighlighter(highlighter) {
	return { highlight: (code, language) => toLines(highlighter(code, EDITORS_LANGUAGE[language])) };
}
/** Either highlighter shape as the seam's. */
function toSeam(highlighter) {
	return typeof highlighter === "function" ? classNameHighlighter(highlighter) : highlighter;
}
/** The seam's lines as React nodes, joined by newlines (plus the code's own trailing newline, so the text is unchanged). */
function renderLines(lines, trailingNewline) {
	const out = [];
	lines.forEach((line, i) => {
		if (i > 0) out.push("\n");
		line.forEach((token, j) => {
			const className = tokenClassName(token);
			out.push(className === null ? token.text : /* @__PURE__ */ jsx("span", {
				className,
				children: token.text
			}, `${i}.${j}`));
		});
	});
	if (trailingNewline) out.push("\n");
	return out;
}
/**
* Highlighted tokens for `code` (plain text for an unknown language), as React nodes, outside a component's hooks:
* `highlighter`'s answer when it has one now, else its fallback (default the built-in highlighter). Inside React,
* `HighlightedCode` also re-renders exact when a lazy engine's grammar arrives.
*/
function highlightTokens(code, language, highlighter) {
	return renderLines(highlightNow(highlighter === void 0 ? builtinHighlighter : toSeam(highlighter), code, seamLanguage(language)), code.endsWith("\n"));
}
/** A read-only highlighted code block. */
function HighlightedCode({ code, language, highlighter, tokens, className }) {
	const own = useMemo(() => tokens !== void 0 ? { highlight: () => tokens } : highlighter === void 0 ? void 0 : toSeam(highlighter), [tokens, highlighter]);
	const { lines, exact } = useHighlight(code, seamLanguage(language), own);
	return /* @__PURE__ */ jsx("pre", {
		"data-language": languageFromName(language),
		"data-highlight": exact ? "exact" : "fallback",
		tabIndex: 0,
		className: cn(CODE_SURFACE_CLASS, CODE_TOKEN_CLASS, "overflow-x-auto px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring", className),
		children: /* @__PURE__ */ jsx("code", { children: renderLines(lines, code.endsWith("\n")) })
	});
}
//#endregion
export { CODE_SURFACE_CLASS, CODE_TOKEN_CLASS, HighlightedCode, HighlighterProvider, classNameHighlighter, highlightTokens, renderHighlightTokens, useHighlighter };
