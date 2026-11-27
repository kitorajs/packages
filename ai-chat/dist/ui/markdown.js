"use client";
import { parseMarkdown } from "../core/markdown.js";
import { Fragment, memo, useMemo } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { CodeBlock, CopyButton, useCodeBlockContext } from "@kitora/display";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@kitora/ui/hover-card";
import { Prose } from "@kitora/ui/prose";
//#region src/ui/markdown.tsx
/** Host for source domains in chips: "github.com" from a full URL, the URL itself when it does not parse. */
function hostOf(url) {
	try {
		return new URL(url).hostname.replace(/^www\./, "");
	} catch {
		return url;
	}
}
function Citation({ index, sources }) {
	const source = sources[index - 1];
	if (!source) return /* @__PURE__ */ jsxs("sup", {
		className: "text-muted-foreground",
		children: [
			"[",
			index,
			"]"
		]
	});
	return /* @__PURE__ */ jsxs(HoverCard, { children: [/* @__PURE__ */ jsx(HoverCardTrigger, {
		href: source.url,
		target: "_blank",
		rel: "noreferrer",
		"aria-label": `Source ${index}: ${source.title}`,
		className: "not-prose mx-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded bg-muted px-1 align-[1px] font-mono text-[10px] font-medium text-muted-foreground tabular-nums no-underline transition-colors hover:bg-primary hover:text-primary-foreground",
		children: index
	}), /* @__PURE__ */ jsxs(HoverCardContent, {
		className: "w-72 p-3 text-[12px]",
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "mb-1 flex items-center gap-1.5 text-[11px] text-muted-foreground",
				children: /* @__PURE__ */ jsx("span", {
					className: "font-medium",
					children: source.siteName ?? hostOf(source.url)
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "font-medium leading-snug text-foreground",
				children: source.title
			}),
			source.snippet ? /* @__PURE__ */ jsx("p", {
				className: "mt-1 line-clamp-3 text-muted-foreground",
				children: source.snippet
			}) : null
		]
	})] });
}
function renderInline(nodes, sources, r, keyPrefix = "") {
	return nodes.map((node, i) => {
		const key = `${keyPrefix}${i}`;
		switch (node.type) {
			case "text": return node.text;
			case "code": return /* @__PURE__ */ jsx("code", { children: node.text }, key);
			case "strong": return /* @__PURE__ */ jsx("strong", {
				className: "font-semibold",
				children: renderInline(node.children, sources, r, `${key}.`)
			}, key);
			case "em": return /* @__PURE__ */ jsx("em", { children: renderInline(node.children, sources, r, `${key}.`) }, key);
			case "del": return /* @__PURE__ */ jsx("del", {
				className: "text-muted-foreground",
				children: renderInline(node.children, sources, r, `${key}.`)
			}, key);
			case "link":
				if (r.link) return /* @__PURE__ */ jsx(Fragment, { children: r.link({
					href: node.href,
					children: renderInline(node.children, sources, r, `${key}.`)
				}) }, key);
				return /* @__PURE__ */ jsx("a", {
					href: node.href,
					target: "_blank",
					rel: "noreferrer",
					children: renderInline(node.children, sources, r, `${key}.`)
				}, key);
			case "cite":
				if (r.citation) return /* @__PURE__ */ jsx(Fragment, { children: r.citation({
					index: node.index,
					source: sources[node.index - 1]
				}) }, key);
				return /* @__PURE__ */ jsx(Citation, {
					index: node.index,
					sources
				}, key);
		}
	});
}
/** The fence's label: its language, or "text" when the fence names none. */
function fenceLabel(lang) {
	return lang || "text";
}
/**
* The body of the default code block: display's `CodeBlock.Line`s in a `<pre>` that is a named Tab
* stop, because long lines scroll sideways and keyboard users must reach it to scroll with the
* arrow keys (axe scrollable-region-focusable). Display's own `CodeBlock.Body` has no name, so the
* body is composed here from the public line part and the block's context.
*/
function ChatCodeBody({ label }) {
	const { lines, startLine } = useCodeBlockContext();
	return /* @__PURE__ */ jsx("pre", {
		tabIndex: 0,
		role: "region",
		"aria-label": `Code: ${label}`,
		className: "overflow-x-auto py-2 font-mono text-[12px] leading-relaxed whitespace-pre outline-none [font-variant-ligatures:none] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
		children: /* @__PURE__ */ jsx("code", {
			className: "grid min-w-max",
			children: lines.map((tokens, i) => /* @__PURE__ */ jsx(CodeBlock.Line, {
				tokens,
				number: startLine + i
			}, i))
		})
	});
}
/**
* The default code block, built from `@kitora/display`'s CodeBlock parts: a language label,
* Copy (inert until the fence closes, so a half-streamed block is never copied), and the
* highlighted, keyboard-reachable body. Not in the package barrel: a host swaps it through
* `renderers.code`, and a standalone block is display's `CodeBlock`.
*/
function ChatCodeBlock({ lang, text, open }) {
	const label = fenceLabel(lang);
	return /* @__PURE__ */ jsxs(CodeBlock.Root, {
		code: text,
		language: label,
		lineNumbers: false,
		className: "not-prose my-2 bg-muted/40 text-[12px]",
		children: [/* @__PURE__ */ jsxs(CodeBlock.Header, {
			className: "h-7 bg-muted/60 text-[11px] text-muted-foreground",
			children: [/* @__PURE__ */ jsx(CodeBlock.Title, {
				className: "font-mono font-normal text-muted-foreground",
				children: label
			}), /* @__PURE__ */ jsx(CopyButton, {
				value: text,
				label: "Copy code",
				disabled: open
			})]
		}), /* @__PURE__ */ jsx(ChatCodeBody, { label })]
	});
}
function renderBlocks(blocks, sources, r) {
	return blocks.map((block, i) => {
		switch (block.type) {
			case "paragraph": return /* @__PURE__ */ jsx("p", {
				className: "whitespace-pre-wrap",
				children: renderInline(block.children, sources, r)
			}, i);
			case "heading": {
				const Tag = `h${block.level}`;
				return /* @__PURE__ */ jsx(Tag, { children: renderInline(block.children, sources, r) }, i);
			}
			case "code": return r.code ? /* @__PURE__ */ jsx(Fragment, { children: r.code({
				lang: block.lang,
				text: block.text,
				open: block.open
			}) }, i) : /* @__PURE__ */ jsx(ChatCodeBlock, {
				lang: block.lang,
				text: block.text,
				open: block.open
			}, i);
			case "hr": return /* @__PURE__ */ jsx("hr", {}, i);
			case "quote": return /* @__PURE__ */ jsx("blockquote", { children: renderBlocks(block.children, sources, r) }, i);
			case "list": {
				const items = block.items.map((item, j) => /* @__PURE__ */ jsxs("li", { children: [item.checked !== void 0 ? /* @__PURE__ */ jsx("input", {
					type: "checkbox",
					checked: item.checked,
					readOnly: true,
					disabled: true,
					"aria-label": item.checked ? "Done" : "Not done"
				}) : null, /* @__PURE__ */ jsx("span", { children: renderInline(item.children, sources, r) })] }, j));
				return block.ordered ? /* @__PURE__ */ jsx("ol", {
					start: block.start,
					children: items
				}, i) : /* @__PURE__ */ jsx("ul", { children: items }, i);
			}
			case "table": return /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsxs("table", {
				className: "tabular-nums",
				children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", { children: block.head.map((cell, c) => /* @__PURE__ */ jsx("th", {
					style: { textAlign: block.align[c] ?? void 0 },
					children: renderInline(cell, sources, r)
				}, c)) }) }), /* @__PURE__ */ jsx("tbody", { children: block.rows.map((row, ri) => /* @__PURE__ */ jsx("tr", { children: row.map((cell, c) => /* @__PURE__ */ jsx("td", {
					style: { textAlign: block.align[c] ?? void 0 },
					children: renderInline(cell, sources, r)
				}, c)) }, ri)) })]
			}) }, i);
		}
	});
}
const NO_SOURCES = [];
const DEFAULT_RENDERERS = {};
/** Markdown for chat text. Parsing is memoised on the text, so a re-render that does not change it costs nothing. */
const Markdown = /* @__PURE__ */ memo(function Markdown({ text, sources = NO_SOURCES, streaming = false, renderers = DEFAULT_RENDERERS, className }) {
	const blocks = useMemo(() => parseMarkdown(text), [text]);
	return /* @__PURE__ */ jsxs(Prose, {
		size: "sm",
		className,
		"data-markdown": "",
		"data-streaming": streaming ? "" : void 0,
		children: [renderBlocks(blocks, sources, renderers), streaming ? /* @__PURE__ */ jsx("span", {
			"aria-hidden": true,
			className: "not-prose ms-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse rounded-sm bg-foreground/70"
		}) : null]
	});
});
//#endregion
export { ChatCodeBlock, Markdown, hostOf };
