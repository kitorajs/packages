"use client";
import { cn } from "./utils.js";
import { Button } from "./button.js";
import { IconName } from "./icon-name.js";
import { Input as Input$1 } from "./input.js";
import { Select as Select$1, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select.js";
import { usePagination } from "@kitora/primitives/react";
import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon, ChevronsLeftIcon, ChevronsRightIcon, MoreHorizontalIcon } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/pagination.tsx
/** The pager's landmark: a centred `<nav aria-label="pagination">` around `PaginationContent`. */
function Pagination({ className, ...props }) {
	return /* @__PURE__ */ jsx("nav", {
		"aria-label": "pagination",
		"data-slot": "pagination",
		className: cn("mx-auto flex w-full justify-center", className),
		...props
	});
}
/** The row of chips: a `<ul>` that goes in `Pagination` and holds `PaginationItem`s. */
function PaginationContent({ className, ...props }) {
	return /* @__PURE__ */ jsx("ul", {
		"data-slot": "pagination-content",
		className: cn("flex items-center gap-0.5", className),
		...props
	});
}
/** One slot in `PaginationContent`: an `<li>` around a link, a chip or an ellipsis. */
function PaginationItem({ ...props }) {
	return /* @__PURE__ */ jsx("li", {
		"data-slot": "pagination-item",
		...props
	});
}
/** Swallows the activation of a disabled link (a click, or Enter, which a link turns into a click). */
function preventDisabled(event) {
	event.preventDefault();
}
/** A page chip: a ghost `Button` drawn as an `<a>` (or `render`), outlined when `isActive`. Goes in a `PaginationItem`. */
function PaginationLink({ className, isActive, size = "icon", disabled = false, render, onClick, children, ...props }) {
	const element = render ?? React.createElement("a");
	const state = disabled ? {
		"aria-disabled": true,
		"data-disabled": "",
		onClick: preventDisabled
	} : onClick ? { onClick } : null;
	return /* @__PURE__ */ jsx(Button, {
		asChild: true,
		variant: isActive ? "outline" : "ghost",
		size,
		className: cn(disabled && "aria-disabled:pointer-events-none aria-disabled:opacity-50", className),
		children: React.cloneElement(element, {
			"aria-current": isActive ? "page" : void 0,
			"data-slot": "pagination-link",
			"data-active": isActive,
			...props,
			...state,
			children
		})
	});
}
/** The previous-page chip: a left chevron (mirrored right to left) and `text`, which hides under `sm`. */
function PaginationPrevious({ className, text = "Previous", ...props }) {
	return /* @__PURE__ */ jsxs(PaginationLink, {
		"aria-label": "Go to previous page",
		size: "default",
		className: cn("ps-1.5!", className),
		...props,
		children: [/* @__PURE__ */ jsx(ChevronLeftIcon, {
			"data-icon": "inline-start",
			className: "rtl:rotate-180"
		}), /* @__PURE__ */ jsx("span", {
			className: "hidden sm:block",
			children: text
		})]
	});
}
/** The next-page chip: `text`, which hides under `sm`, and a right chevron (mirrored right to left). */
function PaginationNext({ className, text = "Next", ...props }) {
	return /* @__PURE__ */ jsxs(PaginationLink, {
		"aria-label": "Go to next page",
		size: "default",
		className: cn("pe-1.5!", className),
		...props,
		children: [/* @__PURE__ */ jsx("span", {
			className: "hidden sm:block",
			children: text
		}), /* @__PURE__ */ jsx(ChevronRightIcon, {
			"data-icon": "inline-end",
			className: "rtl:rotate-180"
		})]
	});
}
/** Jump to the first page: an icon chip (double chevron, mirrored in right-to-left text). */
function PaginationFirst({ ...props }) {
	return /* @__PURE__ */ jsx(IconName, {
		label: props["aria-label"] ?? "Go to first page",
		children: /* @__PURE__ */ jsx(PaginationLink, {
			"aria-label": "Go to first page",
			"data-slot": "pagination-first",
			...props,
			children: /* @__PURE__ */ jsx(ChevronsLeftIcon, { className: "rtl:rotate-180" })
		})
	});
}
/** Jump to the last page: an icon chip (double chevron, mirrored in right-to-left text). */
function PaginationLast({ ...props }) {
	return /* @__PURE__ */ jsx(IconName, {
		label: props["aria-label"] ?? "Go to last page",
		children: /* @__PURE__ */ jsx(PaginationLink, {
			"aria-label": "Go to last page",
			"data-slot": "pagination-last",
			...props,
			children: /* @__PURE__ */ jsx(ChevronsRightIcon, { className: "rtl:rotate-180" })
		})
	});
}
/** The gap between page runs: a "…" icon, hidden from screen readers, with `label` as screen-reader text. */
function PaginationEllipsis({ className, label = "More pages", ...props }) {
	return /* @__PURE__ */ jsxs("span", {
		"aria-hidden": true,
		"data-slot": "pagination-ellipsis",
		className: cn("flex size-8 items-center justify-center [&_svg:not([class*='size-'])]:size-4", className),
		...props,
		children: [/* @__PURE__ */ jsx(MoreHorizontalIcon, {}), /* @__PURE__ */ jsx("span", {
			className: "sr-only",
			children: label
		})]
	});
}
/**
* The behaviour of "Go to page __" for a box of your own: digits only, Enter or `commit` jumps to the typed page clamped to
* 1…`totalPages` and clears it (Enter never submits a host form), Escape clears a draft and stops there (with nothing typed it reaches the
* host, so a dialog closes). `PaginationJumpToPage` runs on it.
*/
function usePaginationJump({ totalPages = Number.POSITIVE_INFINITY, onJump, disabled = false }) {
	const [draft, setDraft] = React.useState("");
	const commit = () => {
		const typed = Number.parseInt(draft, 10);
		if (disabled || Number.isNaN(typed)) return;
		onJump(Math.min(Number.isFinite(totalPages) ? Math.max(1, Math.floor(totalPages)) : Number.POSITIVE_INFINITY, Math.max(1, typed)));
		setDraft("");
	};
	return {
		draft,
		commit,
		inputProps: {
			value: draft,
			onChange: (event) => setDraft(event.target.value.replace(/[^0-9]/g, "")),
			onKeyDown: (event) => {
				if (event.key === "Enter") {
					event.preventDefault();
					commit();
				} else if (event.key === "Escape" && draft !== "") {
					event.stopPropagation();
					setDraft("");
				}
			}
		}
	};
}
/**
* "Go to page __": a labelled numeric text box (digits only). Enter or Go commits the typed page, clamped to 1…`totalPages`, then clears
* it; Escape clears the draft. It renders no `<form>` (so it sits inside a host form without nesting one; Enter never submits the host
* form), and its id is generated, so two pagers on a page never collide.
*/
function PaginationJumpToPage({ totalPages = Number.POSITIVE_INFINITY, page, onJump, label = DEFAULT_PAGINATION_LABELS.jumpTo, goLabel = DEFAULT_PAGINATION_LABELS.go, showGoButton = true, disabled = false, className, ...props }) {
	const id = React.useId();
	const { draft, commit, inputProps } = usePaginationJump({
		totalPages,
		onJump,
		disabled
	});
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "pagination-jump",
		className: cn("flex items-center gap-1.5 text-sm", className),
		...props,
		children: [
			/* @__PURE__ */ jsx("label", {
				htmlFor: id,
				className: "whitespace-nowrap text-muted-foreground",
				children: label
			}),
			/* @__PURE__ */ jsx(Input$1, {
				id,
				size: "sm",
				inputMode: "numeric",
				autoComplete: "off",
				...inputProps,
				placeholder: page === void 0 ? void 0 : String(page),
				disabled,
				className: "w-14 px-2 text-center tabular-nums"
			}),
			showGoButton ? /* @__PURE__ */ jsx(Button, {
				type: "button",
				size: "sm",
				variant: "outline",
				disabled: disabled || draft === "",
				onClick: commit,
				children: goLabel
			}) : null
		]
	});
}
const DEFAULT_PAGE_SIZE_OPTIONS = [
	10,
	20,
	50,
	100
];
/** Rows per page: a ui `Select` (listbox semantics: arrows, typeahead, Enter, Escape) named by its visible label; `Infinity` shows as "All". */
function PaginationPageSize({ value, defaultValue, onValueChange, options = DEFAULT_PAGE_SIZE_OPTIONS, label = DEFAULT_PAGINATION_LABELS.pageSize, allLabel = DEFAULT_PAGINATION_LABELS.all, disabled, className, ...props }) {
	const labelId = React.useId();
	const items = options.map((size) => ({
		value: size,
		label: Number.isFinite(size) ? String(size) : allLabel
	}));
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "pagination-page-size",
		className: cn("flex items-center gap-1.5 text-sm", className),
		...props,
		children: [/* @__PURE__ */ jsx("span", {
			id: labelId,
			className: "whitespace-nowrap text-muted-foreground",
			children: label
		}), /* @__PURE__ */ jsxs(Select$1, {
			items,
			value,
			defaultValue: value === void 0 ? defaultValue ?? options[0] : void 0,
			disabled,
			onValueChange: (next) => {
				if (next !== null) onValueChange?.(next);
			},
			children: [/* @__PURE__ */ jsx(SelectTrigger, {
				size: "sm",
				"aria-labelledby": labelId,
				className: "tabular-nums",
				children: /* @__PURE__ */ jsx(SelectValue, {})
			}), /* @__PURE__ */ jsx(SelectContent, { children: items.map((item) => /* @__PURE__ */ jsx(SelectItem, {
				value: item.value,
				className: "tabular-nums",
				children: item.label
			}, item.label)) })]
		})]
	});
}
/** The English strings `PaginationControl`, `PaginationJumpToPage` and `PaginationPageSize` use for any label left out. */
const DEFAULT_PAGINATION_LABELS = {
	nav: "pagination",
	previous: "Go to previous page",
	next: "Go to next page",
	first: "Go to first page",
	last: "Go to last page",
	previousText: "Previous",
	nextText: "Next",
	page: (page, current) => current ? `Page ${page}, current page` : `Go to page ${page}`,
	morePages: "More pages",
	jumpTo: "Go to page",
	go: "Go",
	pageSize: "Per page",
	all: "All"
};
/**
* A complete pager: previous, the page chips with ellipses, next (and optionally first / last), built from the parts
* above on `usePagination`. Controlled (`page` + `onPageChange`) or not (`defaultPage`).
*/
function PaginationControl({ totalPages, page: pageProp, defaultPage, onPageChange, siblingCount, boundaryCount, showFirstLast = false, showPreviousNext = true, disabled = false, getPageHref, labels: labelsProp, showJumpToPage = false, pageSize, defaultPageSize, pageSizeOptions, onPageSizeChange, className, ...props }) {
	const labels = {
		...DEFAULT_PAGINATION_LABELS,
		...labelsProp
	};
	const pager = usePagination({
		totalPages,
		page: pageProp,
		defaultPage,
		onPageChange,
		siblingCount,
		boundaryCount,
		disabled
	});
	const known = Number.isFinite(totalPages);
	const showPageSize = pageSize !== void 0 || defaultPageSize !== void 0 || pageSizeOptions !== void 0 || onPageSizeChange !== void 0;
	const extras = showJumpToPage || showPageSize;
	/** The props that make one chip go to `target`: a link with its URL, or a button. */
	const chip = (target, enabled, move) => ({
		disabled: !enabled,
		...getPageHref ? { href: getPageHref(Math.max(1, target)) } : { render: /* @__PURE__ */ jsx("button", { type: "button" }) },
		onClick: (event) => move(event.nativeEvent)
	});
	return /* @__PURE__ */ jsxs(Pagination, {
		"aria-label": labels.nav,
		"data-slot": "pagination-control",
		className: cn(extras && "flex-wrap items-center gap-x-4 gap-y-2", className),
		...props,
		children: [
			/* @__PURE__ */ jsxs(PaginationContent, { children: [
				showFirstLast ? /* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(PaginationFirst, {
					"aria-label": labels.first,
					...chip(1, pager.hasPrevious, pager.first)
				}) }) : null,
				showPreviousNext ? /* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(PaginationPrevious, {
					"aria-label": labels.previous,
					text: labels.previousText,
					...chip(pager.page - 1, pager.hasPrevious, pager.previous)
				}) }) : null,
				pager.items.map((item) => typeof item === "number" ? /* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(PaginationLink, {
					isActive: item === pager.page,
					"aria-label": labels.page(item, item === pager.page),
					...chip(item, !disabled, (event) => pager.setPage(item, event)),
					children: item
				}) }, item) : /* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(PaginationEllipsis, { label: labels.morePages }) }, item)),
				showPreviousNext ? /* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(PaginationNext, {
					"aria-label": labels.next,
					text: labels.nextText,
					...chip(pager.page + 1, pager.hasNext, pager.next)
				}) }) : null,
				showFirstLast && known ? /* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(PaginationLast, {
					"aria-label": labels.last,
					...chip(totalPages, pager.hasNext, pager.last)
				}) }) : null
			] }),
			showJumpToPage ? /* @__PURE__ */ jsx(PaginationJumpToPage, {
				totalPages,
				page: pager.page,
				disabled,
				label: labels.jumpTo,
				goLabel: labels.go,
				onJump: (target) => pager.setPage(target, void 0, "jump")
			}) : null,
			showPageSize ? /* @__PURE__ */ jsx(PaginationPageSize, {
				value: pageSize,
				defaultValue: defaultPageSize,
				options: pageSizeOptions,
				onValueChange: onPageSizeChange,
				disabled,
				label: labels.pageSize,
				allLabel: labels.all
			}) : null
		]
	});
}
//#endregion
export { DEFAULT_PAGINATION_LABELS, Pagination, PaginationContent, PaginationControl, PaginationEllipsis, PaginationFirst, PaginationItem, PaginationJumpToPage, PaginationLast, PaginationLink, PaginationNext, PaginationPageSize, PaginationPrevious, usePaginationJump };
