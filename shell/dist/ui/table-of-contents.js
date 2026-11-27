"use client";
import { useTableOfContents } from "../react/toc.js";
import { useId } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/table-of-contents.tsx
/** Indent per nesting level, in px, on top of the link's own inline-start padding. */
const INDENT_PX = 12;
/** The link's inline-start padding at depth 0, in px (room for the active bar). */
const BASE_PAD_PX = 12;
/**
* One link. The bar is the link's inline-start border: transparent, then the primary colour while active. The colour change is a transition the
* reduced-motion setting turns off.
*/
const LINK_CLASS = "block border-s-2 border-transparent py-1 pe-2 text-[13px] leading-5 text-muted-foreground no-underline outline-none transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-ring/50 data-[active]:border-primary data-[active]:font-medium data-[active]:text-foreground motion-reduce:transition-none";
/** True for a press the page should handle itself (a plain primary click); a modified click opens the link the browser's way (new tab, …). */
function isPlainClick(event) {
	return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}
/** See the file header. */
function TableOfContents({ title = "On this page", "aria-label": ariaLabel, sticky = false, stickyTop = 16, renderLabel, className, classNames = {}, ...options }) {
	const toc = useTableOfContents(options);
	const titleId = useId();
	if (toc.flat.length === 0) return null;
	const list = (nodes, nested) => /* @__PURE__ */ jsx("ul", {
		role: "list",
		"data-shell-toc-list": "",
		className: cn("flex flex-col", nested ? "" : "border-s border-border", classNames.list),
		children: nodes.map((node) => {
			const active = node.id === toc.activeId;
			return /* @__PURE__ */ jsxs("li", {
				"data-shell-toc-item": "",
				"data-depth": node.depth,
				className: cn("-ms-px", classNames.item),
				children: [/* @__PURE__ */ jsx("a", {
					href: `#${node.id}`,
					"aria-current": active ? "location" : void 0,
					"data-active": active ? "" : void 0,
					className: cn(LINK_CLASS, classNames.link),
					style: { paddingInlineStart: BASE_PAD_PX + node.depth * INDENT_PX },
					onClick: (event) => {
						if (!isPlainClick(event)) return;
						event.preventDefault();
						toc.navigate(node.id);
					},
					children: renderLabel ? renderLabel(node, active) : node.label
				}), node.children.length > 0 ? list(node.children, true) : null]
			}, node.id);
		})
	});
	return /* @__PURE__ */ jsxs("nav", {
		"data-shell-toc": "",
		"aria-labelledby": title === null ? void 0 : titleId,
		"aria-label": title === null ? ariaLabel ?? "On this page" : void 0,
		className: cn("flex min-w-0 flex-col gap-2 text-[13px]", sticky && "sticky self-start", classNames.root, className),
		style: sticky ? { top: stickyTop } : void 0,
		children: [title === null ? null : /* @__PURE__ */ jsx("p", {
			id: titleId,
			className: cn("text-[12px] font-medium text-foreground", classNames.title),
			children: title
		}), list(toc.tree, false)]
	});
}
//#endregion
export { TableOfContents };
