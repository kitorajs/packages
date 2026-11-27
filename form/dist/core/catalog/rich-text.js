//#region src/core/catalog/rich-text.ts
/** Stored value formats a RichTextField can keep. Canonical list. */
const RICH_TEXT_FORMATS = ["json", "html"];
/** Node types that end a block: plain-text output puts a line break after each. */
const BLOCK_TYPES = /* @__PURE__ */ new Set([
	"paragraph",
	"heading",
	"blockquote",
	"codeBlock",
	"listItem",
	"horizontalRule"
]);
const isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
/** Is `v` a JSON rich-text document (`{ type: "doc", … }`)? The guard every helper narrows with. */
function isRichTextDoc(v) {
	return isRecord(v) && v.type === "doc";
}
/** Is `v` a structurally valid node (type string, optional text string, optional child list)? */
function isNode(v) {
	return isRecord(v) && typeof v.type === "string" && (v.text === void 0 || typeof v.text === "string") && (v.content === void 0 || Array.isArray(v.content));
}
/** Text of a node tree, one line per block. */
function textOfNode(node) {
	if (node.type === "text") return node.text ?? "";
	if (node.type === "hardBreak") return "\n";
	const inner = (node.content ?? []).filter(isNode).map(textOfNode).join("");
	return BLOCK_TYPES.has(node.type) && !inner.endsWith("\n") ? `${inner}\n` : inner;
}
/** Named HTML entities the plain-text reader decodes (the ones an editor emits for text). */
const HTML_ENTITIES = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: "\"",
	"#39": "'",
	nbsp: " "
};
/**
* Plain text of a rich-text value, whatever its stored format:
* a `RichTextDoc` (one line per block), an HTML string (tags dropped, common
* entities decoded, block ends become line breaks) or any other string as-is.
* Anything else (`null`, `undefined`, a number) reads as `""`.
*/
function richTextPlainText(value) {
	if (isRichTextDoc(value)) return textOfNode(value).replace(/\n+$/, "");
	if (typeof value !== "string") return "";
	return value.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|h[1-6]|li|blockquote|pre)>/gi, "\n").replace(/<[^>]*>/g, "").replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e) => HTML_ENTITIES[e] ?? "").replace(/\n+$/, "");
}
/** Characters of text content — what `minLength`/`maxLength` count (line breaks between blocks are not characters the author typed). */
function richTextLength(value) {
	return richTextPlainText(value).replace(/\n/g, "").length;
}
/**
* Empty for `required`: no visible text. An editor's "empty" document is
* `{ type: "doc", content: [{ type: "paragraph" }] }` — an object, so the
* generic empty check would call it filled. RichTextField stores `null` for
* such a document; this is the same test for values that arrive from elsewhere.
*/
function isRichTextEmpty(value) {
	return richTextPlainText(value).trim() === "";
}
/** Markdown for one inline text leaf, with its marks applied innermost-first. */
function inlineMarkdown(node) {
	if (node.type === "hardBreak") return "  \n";
	if (node.type !== "text") return (node.content ?? []).filter(isNode).map(inlineMarkdown).join("");
	let out = node.text ?? "";
	for (const mark of node.marks ?? []) if (mark.type === "bold") out = `**${out}**`;
	else if (mark.type === "italic") out = `_${out}_`;
	else if (mark.type === "strike") out = `~~${out}~~`;
	else if (mark.type === "code") out = `\`${out}\``;
	else if (mark.type === "link" && typeof mark.attrs?.href === "string") out = `[${out}](${mark.attrs.href})`;
	return out;
}
/** Markdown blocks of a node list at list depth `depth`. */
function blocksMarkdown(nodes, depth) {
	const indent = "  ".repeat(depth);
	return nodes.filter(isNode).flatMap((node) => {
		const inline = () => (node.content ?? []).filter(isNode).map(inlineMarkdown).join("");
		switch (node.type) {
			case "paragraph": return [inline()];
			case "heading": {
				const level = typeof node.attrs?.level === "number" ? node.attrs.level : 1;
				return [`${"#".repeat(level)} ${inline()}`];
			}
			case "blockquote": return [blocksMarkdown(node.content ?? [], 0).join("\n\n").replace(/^/gm, "> ")];
			case "codeBlock": return [`\`\`\`${typeof node.attrs?.language === "string" ? node.attrs.language : ""}\n${textOfNode(node).replace(/\n$/, "")}\n\`\`\``];
			case "horizontalRule": return ["---"];
			case "bulletList":
			case "orderedList": {
				const start = typeof node.attrs?.start === "number" ? node.attrs.start : 1;
				return [(node.content ?? []).filter(isNode).map((item, i) => {
					const marker = node.type === "bulletList" ? "-" : `${start + i}.`;
					const [first = "", ...rest] = blocksMarkdown(item.content ?? [], depth + 1);
					return [`${indent}${marker} ${first}`, ...rest].join("\n");
				}).join("\n")];
			}
			default: return [inline()];
		}
	});
}
/**
* CommonMark text of a JSON document (one-way: the field never parses markdown
* back). Covers the starter set — paragraphs, headings, bold / italic / strike
* / code / links, bullet and ordered lists (nested), blockquotes, code blocks,
* rules, hard breaks. Use it in `toSubmit` when a backend wants markdown:
* `toSubmit: (v) => ({ ...v, body: richTextToMarkdown(v.body) })`.
* A value that is not a document yields `""`.
*/
function richTextToMarkdown(value) {
	if (!isRichTextDoc(value)) return "";
	return blocksMarkdown(value.content ?? [], 0).join("\n\n");
}
//#endregion
export { RICH_TEXT_FORMATS, isRichTextDoc, isRichTextEmpty, richTextLength, richTextPlainText, richTextToMarkdown };
