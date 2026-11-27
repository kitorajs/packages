"use client";
import { safeHref } from "../core/link.js";
import { HighlightedCode } from "../ui/highlight.js";
import { PROSE_CLASS } from "../ui/prose.js";
import { Fragment, useMemo } from "react";
import { cn } from "@kitora/ui/utils";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { Lexer } from "marked";
//#region src/markdown/preview.tsx
/** Every token type marked emits with a typed shape; anything else is an extension's token. */
const MARKED_TYPES = /* @__PURE__ */ new Set([
	"blockquote",
	"br",
	"checkbox",
	"code",
	"codespan",
	"def",
	"del",
	"em",
	"escape",
	"heading",
	"hr",
	"html",
	"image",
	"link",
	"list",
	"list_item",
	"paragraph",
	"space",
	"strong",
	"table",
	"text"
]);
/** Narrows marked's open `Token` union to its typed members (an unknown extension token has no known shape). */
function isMarkedToken(token) {
	return MARKED_TYPES.has(token.type);
}
function renderInline(tokens, options) {
	if (!tokens) return null;
	return tokens.map((token, index) => /* @__PURE__ */ jsx(Fragment, { children: renderToken(token, options) }, index));
}
function renderToken(token, options) {
	const { components, linkPolicy } = options;
	if (!isMarkedToken(token)) return token.raw;
	switch (token.type) {
		case "space":
		case "def": return null;
		case "heading": return renderHeading(token, options);
		case "paragraph": return /* @__PURE__ */ jsx("p", { children: renderInline(token.tokens, options) });
		case "text": return token.tokens ? renderInline(token.tokens, options) : token.text;
		case "escape": return token.text;
		case "strong": return /* @__PURE__ */ jsx("strong", { children: renderInline(token.tokens, options) });
		case "em": return /* @__PURE__ */ jsx("em", { children: renderInline(token.tokens, options) });
		case "del": return /* @__PURE__ */ jsx("s", { children: renderInline(token.tokens, options) });
		case "codespan": return /* @__PURE__ */ jsx("code", { children: token.text });
		case "br": return /* @__PURE__ */ jsx("br", {});
		case "hr": return /* @__PURE__ */ jsx("hr", {});
		case "blockquote": return /* @__PURE__ */ jsx("blockquote", { children: renderInline(token.tokens, options) });
		case "code": return components.code ? components.code({
			code: token.text,
			language: token.lang ?? null
		}) : /* @__PURE__ */ jsx(HighlightedCode, {
			code: token.text,
			language: token.lang ?? null,
			className: "my-2"
		});
		case "link": {
			const href = linkPolicy(token.href);
			const children = renderInline(token.tokens, options);
			if (!href) return children;
			if (components.link) return components.link({
				href,
				title: token.title ?? null,
				children
			});
			return /* @__PURE__ */ jsx("a", {
				href,
				title: token.title ?? void 0,
				target: href.startsWith("#") ? void 0 : "_blank",
				rel: "noreferrer noopener",
				children
			});
		}
		case "image": {
			const src = linkPolicy(token.href);
			if (!src) return `[image: ${token.text}]`;
			return components.image ? components.image({
				src,
				alt: token.text,
				title: token.title ?? null
			}) : /* @__PURE__ */ jsx("img", {
				src,
				alt: token.text,
				title: token.title ?? void 0,
				loading: "lazy"
			});
		}
		case "list": return renderList(token, options);
		case "list_item": return renderInline(token.tokens, options);
		case "checkbox": return /* @__PURE__ */ jsx("input", {
			type: "checkbox",
			checked: token.checked,
			readOnly: true,
			disabled: true
		});
		case "table": return renderTable(token, options);
		case "html":
			if (components.html) return components.html({ text: token.text });
			return /* @__PURE__ */ jsx("span", {
				className: "font-mono text-[12px] text-muted-foreground",
				children: token.text
			});
	}
}
function renderHeading(token, options) {
	const children = renderInline(token.tokens, options);
	if (options.components.heading) return options.components.heading({
		depth: token.depth,
		children
	});
	if (token.depth === 1) return /* @__PURE__ */ jsx("h1", { children });
	if (token.depth === 2) return /* @__PURE__ */ jsx("h2", { children });
	if (token.depth === 3) return /* @__PURE__ */ jsx("h3", { children });
	return /* @__PURE__ */ jsx("h4", {
		className: "text-[13px] font-semibold",
		children
	});
}
function renderList(token, options) {
	const tasks = token.items.some((item) => item.task);
	const items = token.items.map((item, index) => /* @__PURE__ */ jsx("li", {
		"data-type": tasks ? "taskItem" : void 0,
		"data-checked": tasks ? String(item.checked === true) : void 0,
		children: tasks ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("label", { children: /* @__PURE__ */ jsx("input", {
			type: "checkbox",
			checked: item.checked === true,
			readOnly: true,
			"aria-label": item.checked ? "Done" : "Not done"
		}) }), /* @__PURE__ */ jsx("div", { children: renderInline(item.tokens.filter((child) => child.type !== "checkbox"), options) })] }) : renderInline(item.tokens, options)
	}, index));
	if (tasks) return /* @__PURE__ */ jsx("ul", {
		"data-type": "taskList",
		children: items
	});
	return token.ordered ? /* @__PURE__ */ jsx("ol", {
		start: token.start === "" ? void 0 : token.start,
		children: items
	}) : /* @__PURE__ */ jsx("ul", { children: items });
}
function renderTable(token, options) {
	const align = (value) => value ? { textAlign: value } : void 0;
	return /* @__PURE__ */ jsx("div", {
		className: "overflow-x-auto",
		children: /* @__PURE__ */ jsxs("table", { children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { children: token.header.map((cell, index) => /* @__PURE__ */ jsx("th", {
			style: align(cell.align),
			children: renderInline(cell.tokens, options)
		}, index)) }) }), /* @__PURE__ */ jsx("tbody", { children: token.rows.map((row, rowIndex) => /* @__PURE__ */ jsx("tr", { children: row.map((cell, index) => /* @__PURE__ */ jsx("td", {
			style: align(cell.align),
			children: renderInline(cell.tokens, options)
		}, index)) }, rowIndex)) })] })
	});
}
const NO_COMPONENTS = {};
/** Renders markdown with the kit's document typography. Safe for untrusted input. */
function MarkdownPreview({ markdown, className, empty = "Nothing to preview", linkPolicy = safeHref, components = NO_COMPONENTS }) {
	const tokens = useMemo(() => Lexer.lex(markdown, { gfm: true }), [markdown]);
	if (markdown.trim() === "") return /* @__PURE__ */ jsx("div", {
		"data-empty": "",
		className: cn("text-[13px] text-muted-foreground", className),
		children: empty
	});
	return /* @__PURE__ */ jsx("div", {
		className: cn(PROSE_CLASS, className),
		children: renderInline(tokens, {
			linkPolicy,
			components
		})
	});
}
//#endregion
export { MarkdownPreview };
