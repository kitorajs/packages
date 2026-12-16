"use client";
import { useShellLink } from "../react/link.js";
import { useCrumbs } from "../react/parts.js";
import { Fragment } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { ChevronRight, MoreHorizontal } from "lucide-react";
//#region src/ui/breadcrumbs.tsx
/** The trail's root: a `<nav>` landmark around the ordered list of steps. */
function CrumbsRoot({ children, className, listClassName, label = "Breadcrumb" }) {
	return /* @__PURE__ */ jsx("nav", {
		"aria-label": label,
		"data-shell-breadcrumbs": "",
		className: cn("min-w-0", className),
		children: /* @__PURE__ */ jsx("ol", {
			className: cn("flex min-w-0 items-center gap-1 text-[13px]", listClassName),
			children
		})
	});
}
/** One step of the trail, a list item holding a `Breadcrumbs.Link` or `Breadcrumbs.Page`. */
function CrumbsItem({ children, className }) {
	return /* @__PURE__ */ jsx("li", {
		"data-shell-crumb": "",
		className: cn("flex min-w-0 items-center", className),
		children
	});
}
/** A step that is a page: drawn through the link renderer in scope (or `renderLink`). */
function CrumbsLink({ href, children, className, onClick, renderLink }) {
	return useShellLink(renderLink)({
		href,
		onClick,
		children: /* @__PURE__ */ jsx(TruncatedText, { children }),
		className: cn("flex min-w-0 rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring", className)
	});
}
/** The current page, or a step that is not a page (`current` false). */
function CrumbsPage({ children, className, current = true }) {
	return /* @__PURE__ */ jsx(TruncatedText, {
		"aria-current": current ? "page" : void 0,
		"data-current": current ? "" : void 0,
		className: cn(current ? "font-medium text-foreground" : "text-muted-foreground", className),
		children
	});
}
/** The divider between two steps, hidden from assistive tech; a chevron unless `children` replaces it. */
function CrumbsSeparator({ children, className }) {
	return /* @__PURE__ */ jsx("li", {
		"aria-hidden": true,
		"data-shell-crumb-separator": "",
		className: cn("flex items-center text-muted-foreground/60", className),
		children: children ?? /* @__PURE__ */ jsx(ChevronRight, { className: "size-3.5 shrink-0" })
	});
}
/** The hidden middle of a long trail, behind a menu. */
function CrumbsEllipsis({ hidden, onNavigate, className }) {
	return /* @__PURE__ */ jsx("li", {
		className: "flex items-center",
		children: /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
			"aria-label": `${hidden.length} more`,
			className: cn("grid h-6 w-6 place-items-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring", className),
			children: /* @__PURE__ */ jsx(MoreHorizontal, {
				"aria-hidden": true,
				className: "size-4"
			})
		}), /* @__PURE__ */ jsx(DropdownMenuContent, {
			align: "start",
			className: "min-w-40",
			children: hidden.map((c) => /* @__PURE__ */ jsx(DropdownMenuItem, {
				disabled: c.href === void 0,
				onClick: (e) => c.href === void 0 ? void 0 : onNavigate?.(c, e),
				className: "text-[13px]",
				children: c.label
			}, c.id))
		})] })
	});
}
/** The breadcrumb compound parts. */
const Breadcrumbs = {
	Root: CrumbsRoot,
	Item: CrumbsItem,
	Link: CrumbsLink,
	Page: CrumbsPage,
	Separator: CrumbsSeparator,
	Ellipsis: CrumbsEllipsis
};
/** A breadcrumb trail; the last step is the current page (`aria-current="page"`). */
function ShellBreadcrumbs({ items, source, location, max, onNavigate, renderLink, separator, className, classNames = {} }) {
	const { head, hidden, tail, current, items: trail } = useCrumbs({
		items,
		source,
		location,
		max
	});
	if (trail.length === 0) return null;
	const step = (crumb) => /* @__PURE__ */ jsx(Breadcrumbs.Item, {
		className: classNames.item,
		children: crumb === current || crumb.href === void 0 ? /* @__PURE__ */ jsx(Breadcrumbs.Page, {
			current: crumb === current,
			className: classNames.page,
			children: crumb.label
		}) : /* @__PURE__ */ jsx(Breadcrumbs.Link, {
			href: crumb.href,
			onClick: (e) => onNavigate?.(crumb, e),
			renderLink,
			className: classNames.link,
			children: crumb.label
		})
	}, crumb.id);
	const nodes = [
		...head.map(step),
		...hidden.length > 0 ? [/* @__PURE__ */ jsx(Breadcrumbs.Ellipsis, {
			hidden,
			onNavigate,
			className: classNames.ellipsis
		}, "__more")] : [],
		...tail.map(step)
	];
	return /* @__PURE__ */ jsx(Breadcrumbs.Root, {
		className: cn(className, classNames.root),
		listClassName: classNames.list,
		children: nodes.map((node, i) => /* @__PURE__ */ jsxs(Fragment, { children: [i > 0 ? /* @__PURE__ */ jsx(Breadcrumbs.Separator, {
			className: classNames.separator,
			children: separator
		}) : null, node] }, i))
	});
}
//#endregion
export { Breadcrumbs, ShellBreadcrumbs };
