import { insertText, toggleLinePrefix, toggleWrap } from "./text-edits.js";
//#region src/core/markdown-edits.ts
/** Where the preview sits. */
const MARKDOWN_VIEWS = [
	"write",
	"split",
	"preview"
];
/** Labels for the view switch. */
const MARKDOWN_VIEW_LABEL = {
	write: "Write",
	split: "Split",
	preview: "Preview"
};
/** The view after `view` in the write → split → preview cycle. */
function nextMarkdownView(view) {
	return MARKDOWN_VIEWS[(MARKDOWN_VIEWS.indexOf(view) + 1) % MARKDOWN_VIEWS.length];
}
/** The placeholder URL inserted links and images carry, selected so typing replaces it. */
const URL_PLACEHOLDER = "https://";
/** The table a toolbar click inserts. */
const MARKDOWN_TABLE_TEMPLATE = "\n| Column | Column |\n| ------ | ------ |\n| Cell   | Cell   |\n";
/** The fence language a new code block gets. */
const DEFAULT_FENCE = "ts";
/** Inserts `[text](https://)` (or `![text](https://)`) with the URL selected. */
function insertLinkLike(state, fallback, bang) {
	const text = state.value.slice(state.start, state.end) || fallback;
	const inserted = insertText(state, `${bang}[${text}](${URL_PLACEHOLDER})`);
	const urlStart = state.start + bang.length + text.length + 2;
	return {
		...inserted,
		start: urlStart,
		end: urlStart + 8
	};
}
/** Wraps the selection (or `code`) in a fenced block on its own line, with the body selected. */
function insertCodeFence(state, language = DEFAULT_FENCE) {
	const body = state.value.slice(state.start, state.end) || "code";
	const prefix = state.start === 0 || state.value[state.start - 1] === "\n" ? "" : "\n";
	const next = insertText(state, `${prefix}\`\`\`${language}\n${body}\n\`\`\`\n`);
	const bodyStart = state.start + prefix.length + 3 + language.length + 1;
	return {
		...next,
		start: bodyStart,
		end: bodyStart + body.length
	};
}
/** Inserts the table template at the caret. */
function insertTable(state) {
	return insertText(state, MARKDOWN_TABLE_TEMPLATE);
}
/** Inserts an image with the URL selected. */
function insertImage(state) {
	return insertLinkLike(state, "alt text", "!");
}
/** The edit a command makes, or `null` for commands that are not edits (the view switch). */
function markdownEdit(id, state) {
	switch (id) {
		case "markdown.bold": return toggleWrap(state, "**");
		case "markdown.italic": return toggleWrap(state, "_");
		case "markdown.strike": return toggleWrap(state, "~~");
		case "markdown.code": return toggleWrap(state, "`");
		case "markdown.link": return insertLinkLike(state, "link text", "");
		case "markdown.heading": return toggleLinePrefix(state, "## ");
		case "markdown.bulletList": return toggleLinePrefix(state, "- ");
		case "markdown.orderedList": return toggleLinePrefix(state, "1. ");
		case "markdown.taskList": return toggleLinePrefix(state, "- [ ] ");
		case "markdown.quote": return toggleLinePrefix(state, "> ");
		case "markdown.togglePreview": return null;
	}
}
/** Whether Tab at `state` should indent (inside a list item, or over several lines) rather than move focus. */
function tabIndents(state) {
	const lineStart = state.value.lastIndexOf("\n", state.start - 1) + 1;
	return /^\s*([-*+]|\d+[.)]) /.test(state.value.slice(lineStart)) || state.value.slice(state.start, state.end).includes("\n");
}
/** Line and column (1-based) of `offset` in `value`. */
function caretPosition(value, offset) {
	const before = value.slice(0, offset);
	return {
		line: before.split("\n").length,
		column: offset - before.lastIndexOf("\n")
	};
}
//#endregion
export { MARKDOWN_TABLE_TEMPLATE, MARKDOWN_VIEWS, MARKDOWN_VIEW_LABEL, caretPosition, insertCodeFence, insertImage, insertTable, markdownEdit, nextMarkdownView, tabIndents };
