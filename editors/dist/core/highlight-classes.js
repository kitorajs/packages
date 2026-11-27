import { languageFromName } from "./language.js";
import { resolveLanguage } from "@kitora/display/core";
//#region src/core/highlight-classes.ts
/** The seam's token kinds as the highlight.js class names `CODE_TOKEN_CLASS` paints (`null` = plain text). */
const HLJS_CLASS_OF_KIND = {
	plain: null,
	comment: "hljs-comment",
	keyword: "hljs-keyword",
	string: "hljs-string",
	number: "hljs-number",
	function: "hljs-title",
	type: "hljs-type",
	tag: "hljs-name",
	attr: "hljs-attr",
	property: "hljs-property",
	operator: "hljs-operator",
	punctuation: "hljs-punctuation",
	variable: null,
	inserted: "hljs-addition",
	deleted: "hljs-deletion"
};
/** The class a token is drawn with: an engine's own class when it carries one, else its kind's (`null` = plain text). */
function tokenClassName(token) {
	return token.className ?? HLJS_CLASS_OF_KIND[token.kind];
}
/** An editors language id or fence name as the seam's language: the fence name first (`tsx` stays tsx), else its kit id's. */
function seamLanguage(name) {
	const direct = resolveLanguage(name ?? void 0);
	return direct !== "text" ? direct : resolveLanguage(languageFromName(name));
}
/** The seam's language as an editors language id (what a `ClassNameHighlighter` is called with). */
const EDITORS_LANGUAGE = {
	ts: "typescript",
	tsx: "typescript",
	js: "javascript",
	jsx: "javascript",
	json: "json",
	css: "css",
	html: "html",
	bash: "bash",
	python: "python",
	go: "go",
	rust: "rust",
	sql: "sql",
	yaml: "yaml",
	markdown: "markdown",
	diff: "plaintext",
	text: "plaintext"
};
//#endregion
export { EDITORS_LANGUAGE, HLJS_CLASS_OF_KIND, seamLanguage, tokenClassName };
