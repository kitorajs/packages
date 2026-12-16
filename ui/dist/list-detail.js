"use client";
import { cn } from "./utils.js";
import { TruncatedText } from "./truncate.js";
import { NativeSelect } from "./native-select.js";
import { SearchInput } from "./search-input.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/list-detail.tsx
/**
* The value of the overview entry (one compact row per item), as an address
* may name it (`?item=all`).
*/
const LIST_DETAIL_ALL = "all";
/** The default words; pass `labels` to translate them. */
const LIST_DETAIL_LABELS = {
	/** The search box's placeholder; `{count}` is the number of items. */
	search: "Search {count} items",
	/** The search box's accessible name. */
	searchName: "Search the items",
	/** The select's accessible name (a narrow place). */
	select: "Choose an item",
	/** Said when nothing matches; `{query}` is what was typed. */
	noMatch: "No item matches “{query}”."
};
/**
* Which item is shown: `value` when an item (or the overview, when there is
* one) has it, else the first item that needs attention, else (`fallback`)
* the overview or the first item. Undefined only with no item and no
* overview.
*/
function resolveListDetailValue(items, value, withOverview, fallback = "overview") {
	if (withOverview && value === "all") return "all";
	if (value !== void 0 && items.some((i) => i.id === value)) return value;
	const attention = items.find((i) => i.attention);
	if (attention) return attention.id;
	if (withOverview && fallback === "overview") return "all";
	return items[0]?.id ?? (withOverview ? "all" : void 0);
}
/** Whether an item matches the search text (its name, second line or keywords; case does not matter). */
function listDetailMatches(item, search) {
	const q = search.trim().toLowerCase();
	if (!q) return true;
	return [
		item.label,
		item.description ?? "",
		item.keywords ?? ""
	].join(" ").toLowerCase().includes(q);
}
/**
* ListDetail — many items, one at a time, instead of one section per item
* stacked down a page (a job's twenty tables, a login's thirty accounts).
* Where there is room (the part measures its own width with a container
* query, so it works inside a sheet), a list on the start side names every
* item with its badge and a short second line, with a search box from
* `searchFrom` items, sticky while the content scrolls; ↑ and ↓ move between
* the items, Home and End to the first and last. In a narrow place the list
* is a native select above the content. With no `value` the first item that
* needs attention is shown, else the overview or the first item (`fallback`). A single
* item is shown alone, without a list.
*/
function ListDetail({ items, value, defaultValue, onValueChange, children, heading, overview, fallback = "overview", searchFrom = 7, keepMounted = false, labels, className, ...props }) {
	const words = {
		...LIST_DETAIL_LABELS,
		...labels
	};
	const [own, setOwn] = React.useState(defaultValue);
	const [search, setSearch] = React.useState("");
	const listRef = React.useRef(null);
	const withOverview = overview !== void 0 && items.length > 1;
	const shown = resolveListDetailValue(items, value ?? own, withOverview, fallback);
	const choose = (id) => {
		if (value === void 0) setOwn(id);
		onValueChange?.(id);
	};
	const matching = items.filter((i) => listDetailMatches(i, search));
	const current = items.find((i) => i.id === shown);
	const [only] = items;
	if (items.length === 1 && only) return /* @__PURE__ */ jsx("div", {
		"data-slot": "list-detail",
		className,
		...props,
		children: children(only)
	});
	const options = [...withOverview && overview ? [{
		value: "all",
		label: overview.label
	}] : [], ...items.map((i) => ({
		value: i.id,
		label: i.badgeText ? `${i.label} (${i.badgeText})` : i.label
	}))];
	const onKeyDown = (e) => {
		const buttons = Array.from(listRef.current?.querySelectorAll("[data-slot=\"list-detail-item-button\"]") ?? []);
		const at = buttons.indexOf(document.activeElement);
		if (at < 0) return;
		const to = e.key === "ArrowDown" ? at + 1 : e.key === "ArrowUp" ? at - 1 : e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1 : -2;
		if (to === -2) return;
		e.preventDefault();
		buttons[Math.max(0, Math.min(buttons.length - 1, to))]?.focus();
	};
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "list-detail",
		className: cn("@container", className),
		...props,
		children: /* @__PURE__ */ jsxs("div", {
			className: "grid gap-3 @3xl:grid-cols-[15rem_minmax(0,1fr)]",
			children: [
				/* @__PURE__ */ jsxs("div", {
					"data-slot": "list-detail-select",
					className: "flex flex-col gap-1 @3xl:hidden",
					children: [heading && /* @__PURE__ */ jsx("span", {
						className: "text-xs font-medium",
						children: heading
					}), /* @__PURE__ */ jsx(NativeSelect, {
						"aria-label": words.select,
						value: shown ?? "",
						onValueChange: choose,
						options
					})]
				}),
				/* @__PURE__ */ jsxs("nav", {
					"data-slot": "list-detail-list",
					"aria-label": words.select,
					className: "hidden min-w-0 flex-col gap-2 self-start @3xl:sticky @3xl:top-2 @3xl:flex",
					children: [
						heading && /* @__PURE__ */ jsx("span", {
							className: "text-xs font-medium",
							children: heading
						}),
						items.length >= searchFrom && /* @__PURE__ */ jsx(SearchInput, {
							value: search,
							onValueChange: setSearch,
							placeholder: words.search.replace("{count}", String(items.length)),
							"aria-label": words.searchName
						}),
						/* @__PURE__ */ jsxs("ul", {
							ref: listRef,
							onKeyDown,
							className: "flex max-h-[70vh] flex-col gap-0.5 overflow-y-auto pe-1",
							children: [
								withOverview && overview && !search && /* @__PURE__ */ jsx(ListDetailRow, {
									label: overview.label,
									description: overview.description,
									active: shown === "all",
									onChoose: () => choose("all"),
									value: "all"
								}),
								matching.map((i) => /* @__PURE__ */ jsx(ListDetailRow, {
									value: i.id,
									label: i.label,
									description: i.description,
									badge: i.badge,
									attention: i.attention,
									active: shown === i.id,
									onChoose: () => choose(i.id)
								}, i.id)),
								matching.length === 0 && /* @__PURE__ */ jsx("li", {
									"data-slot": "list-detail-empty",
									className: "px-2 py-1.5 text-xs text-muted-foreground",
									children: words.noMatch.replace("{query}", search.trim())
								})
							]
						})
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					"data-slot": "list-detail-content",
					className: "min-w-0",
					children: [shown === "all" && overview ? overview.content : null, keepMounted ? items.map((i) => /* @__PURE__ */ jsx("div", {
						hidden: i.id !== shown,
						children: children(i)
					}, i.id)) : current && children(current)]
				})
			]
		})
	});
}
/** One line of the list: the name and its second line (a press shows the item), the badge beside it. */
function ListDetailRow({ value, label, description, badge, attention, active, onChoose }) {
	return /* @__PURE__ */ jsxs("li", {
		"data-slot": "list-detail-item",
		"data-value": value,
		"data-active": active ? "" : void 0,
		className: cn("flex min-w-0 items-start gap-2 rounded-md px-2 py-1.5", active ? "bg-muted" : "hover:bg-muted/60"),
		children: [/* @__PURE__ */ jsxs("button", {
			type: "button",
			"data-slot": "list-detail-item-button",
			"aria-current": active ? "true" : void 0,
			onClick: onChoose,
			className: "flex min-w-0 flex-1 flex-col items-start text-start outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-sm",
			children: [/* @__PURE__ */ jsx(TruncatedText, {
				measure: "rest",
				className: cn("w-full text-sm", active && "font-medium"),
				children: label
			}), description && /* @__PURE__ */ jsx(TruncatedText, {
				measure: "rest",
				className: cn("w-full text-xs", attention ? "text-destructive" : "text-muted-foreground"),
				children: description
			})]
		}), badge && /* @__PURE__ */ jsx("span", {
			className: "shrink-0 pt-0.5",
			children: badge
		})]
	});
}
//#endregion
export { LIST_DETAIL_ALL, LIST_DETAIL_LABELS, ListDetail, listDetailMatches, resolveListDetailValue };
