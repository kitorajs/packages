import { StreamLanguage, syntaxHighlighting } from "@codemirror/language";
import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { json, jsonParseLinter } from "@codemirror/lang-json";
import { markdown } from "@codemirror/lang-markdown";
import { python } from "@codemirror/lang-python";
import { sql } from "@codemirror/lang-sql";
import { go } from "@codemirror/legacy-modes/mode/go";
import { rust } from "@codemirror/legacy-modes/mode/rust";
import { shell } from "@codemirror/legacy-modes/mode/shell";
import { yaml } from "@codemirror/legacy-modes/mode/yaml";
import { tagHighlighter, tags } from "@lezer/highlight";
//#region src/code/languages.ts
/** The CodeMirror extension that parses and highlights `language`. */
function languageExtension(language) {
	switch (language) {
		case "typescript": return javascript({
			typescript: true,
			jsx: true
		});
		case "javascript": return javascript({ jsx: true });
		case "json": return json();
		case "css": return css();
		case "html": return html();
		case "markdown": return markdown();
		case "python": return python();
		case "sql": return sql();
		case "go": return StreamLanguage.define(go);
		case "rust": return StreamLanguage.define(rust);
		case "bash": return StreamLanguage.define(shell);
		case "yaml": return StreamLanguage.define(yaml);
		case "plaintext": return [];
	}
}
/** Built-in diagnostics: JSON parse errors. Other languages get the host's `lint` only. */
function builtInLinter(language) {
	return language === "json" ? jsonParseLinter() : null;
}
/**
* CodeMirror tags → highlight.js classes. A function, not a top-level array, so the tag reads run only when the
* highlighting is built: a bundler keeps top-level property reads (`tags.comment`) even when nothing uses them.
*/
function hljsTagClasses() {
	return [
		{
			tag: [
				tags.comment,
				tags.lineComment,
				tags.blockComment,
				tags.docComment
			],
			class: "hljs-comment"
		},
		{
			tag: [
				tags.keyword,
				tags.controlKeyword,
				tags.moduleKeyword,
				tags.definitionKeyword,
				tags.operatorKeyword,
				tags.modifier
			],
			class: "hljs-keyword"
		},
		{
			tag: [
				tags.string,
				tags.special(tags.string),
				tags.character
			],
			class: "hljs-string"
		},
		{
			tag: [tags.regexp, tags.escape],
			class: "hljs-regexp"
		},
		{
			tag: [
				tags.number,
				tags.integer,
				tags.float
			],
			class: "hljs-number"
		},
		{
			tag: [
				tags.bool,
				tags.null,
				tags.atom,
				tags.self
			],
			class: "hljs-literal"
		},
		{
			tag: [
				tags.function(tags.variableName),
				tags.function(tags.propertyName),
				tags.definition(tags.function(tags.variableName))
			],
			class: "hljs-title"
		},
		{
			tag: [
				tags.className,
				tags.typeName,
				tags.namespace
			],
			class: "hljs-type"
		},
		{
			tag: [tags.propertyName, tags.definition(tags.propertyName)],
			class: "hljs-property"
		},
		{
			tag: [tags.attributeName],
			class: "hljs-attr"
		},
		{
			tag: [tags.tagName, tags.angleBracket],
			class: "hljs-tag"
		},
		{
			tag: [
				tags.heading,
				tags.heading1,
				tags.heading2,
				tags.heading3
			],
			class: "hljs-section"
		},
		{
			tag: [tags.emphasis],
			class: "hljs-emphasis"
		},
		{
			tag: [tags.strong],
			class: "hljs-strong"
		},
		{
			tag: [tags.link, tags.url],
			class: "hljs-link"
		},
		{
			tag: [
				tags.meta,
				tags.processingInstruction,
				tags.annotation
			],
			class: "hljs-meta"
		},
		{
			tag: [
				tags.operator,
				tags.compareOperator,
				tags.arithmeticOperator,
				tags.logicOperator
			],
			class: "hljs-operator"
		},
		{
			tag: [
				tags.punctuation,
				tags.separator,
				tags.bracket
			],
			class: "hljs-punctuation"
		},
		{
			tag: [tags.standard(tags.variableName), tags.special(tags.variableName)],
			class: "hljs-built_in"
		},
		{
			tag: [tags.inserted],
			class: "hljs-addition"
		},
		{
			tag: [tags.deleted, tags.invalid],
			class: "hljs-deletion"
		}
	];
}
/** CodeMirror tags → highlight.js classes, so `CODE_TOKEN_CLASS` styles both. */
const hljsClassHighlighting = /* @__PURE__ */ syntaxHighlighting(/* @__PURE__ */ tagHighlighter(/*#__PURE__*/ hljsTagClasses()));
//#endregion
export { builtInLinter, hljsClassHighlighting, languageExtension };
