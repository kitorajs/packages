"use client";
import * as React from "react";
import { Input } from "@kitora/ui/input";
import { jsx, jsxs } from "react/jsx-runtime";
import { Search } from "lucide-react";
import { Listbox } from "@kitora/collections/ui";
//#region src/filters/controls/multi-select-control.tsx
/** Above this many options the search box shows by default (`searchable` overrides). */
const SEARCH_THRESHOLD = 3;
/** The listbox's own scroll height in px (same 16rem cap the old list had). */
const LIST_HEIGHT = 256;
/** How long the hosting popover takes to position and run its own initial focus (as the pickers calendar waits). */
const POPOVER_FOCUS_SETTLE_MS = 120;
/** Selector for the listbox's roving tab stop (the option keyboard focus enters on). */
const ROVING_STOP = "[role=\"option\"][tabindex=\"0\"]";
/** Filter options → collection entries (value → id, icon component → node). */
function toEntries(options) {
	return options.map((o) => {
		const Icon = o.icon;
		return {
			id: o.value,
			label: o.label,
			icon: Icon ? /* @__PURE__ */ jsx(Icon, { className: "size-3" }) : void 0
		};
	});
}
/**
* Multi-select filter value: the collections `Listbox` in multiple mode, with
* a search box above it when there are more than three options (or
* `searchable`). Click or Space toggles an option, Enter (in the list or in
* the search box) commits through `onCommit`, ArrowDown in the search box
* moves into the list, and a footer counts the selection.
*/
function MultiSelectControl({ value, onChange, onCommit, options, searchable }) {
	const [query, setQuery] = React.useState("");
	const showSearch = (searchable ?? options.length > SEARCH_THRESHOLD) && options.length > 0;
	const selected = value ?? [];
	const listRef = React.useRef(null);
	const entries = React.useMemo(() => {
		const all = toEntries(options);
		if (!query) return all;
		const q = query.toLowerCase();
		return all.filter((e) => e.label.toLowerCase().includes(q));
	}, [options, query]);
	const onListChange = (ids) => {
		const shown = new Set(entries.map((e) => e.id));
		onChange([...selected.filter((v) => !shown.has(v)), ...ids]);
	};
	const focusList = () => {
		listRef.current?.querySelector(ROVING_STOP)?.focus({ preventScroll: true });
	};
	const showSearchOnMount = React.useRef(showSearch);
	React.useEffect(() => {
		if (showSearchOnMount.current) return;
		const id = window.setTimeout(() => {
			const list = listRef.current;
			const active = document.activeElement;
			if (!list || list.contains(active)) return;
			if (active === document.body || active instanceof HTMLElement && active.contains(list)) list.querySelector(ROVING_STOP)?.focus({ preventScroll: true });
		}, POPOVER_FOCUS_SETTLE_MS);
		return () => window.clearTimeout(id);
	}, []);
	const onSearchKeyDown = (e) => {
		if (e.key === "ArrowDown") {
			e.preventDefault();
			focusList();
		} else if (e.key === "Enter") {
			e.preventDefault();
			onCommit?.();
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col",
		children: [
			showSearch && /* @__PURE__ */ jsx("div", {
				className: "border-b px-2 py-1.5",
				children: /* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ jsx(Search, {
						className: "size-3.5 text-muted-foreground",
						"aria-hidden": "true"
					}), /* @__PURE__ */ jsx(Input, {
						autoFocus: true,
						value: query,
						onChange: (e) => setQuery(e.target.value),
						placeholder: "Search…",
						"aria-label": "Search options",
						className: "h-7 border-0 px-0 shadow-none focus-visible:ring-0",
						onKeyDown: onSearchKeyDown
					})]
				})
			}),
			/* @__PURE__ */ jsx("div", {
				ref: listRef,
				children: /* @__PURE__ */ jsx(Listbox, {
					items: entries,
					selectionMode: "multiple",
					value: selected.filter((v) => entries.some((e) => e.id === v)),
					onChange: onListChange,
					onAction: () => onCommit?.(),
					"aria-label": "Options",
					height: LIST_HEIGHT,
					emptyText: "No options",
					className: "rounded-none border-0 bg-transparent"
				})
			}),
			selected.length > 0 && /* @__PURE__ */ jsx("div", {
				className: "border-t px-2 py-1.5",
				children: /* @__PURE__ */ jsxs("span", {
					className: "text-xs text-muted-foreground",
					children: [selected.length, " selected"]
				})
			})
		]
	});
}
//#endregion
export { MultiSelectControl };
