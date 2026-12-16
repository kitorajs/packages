"use client";
import { COMBOBOX_LIST_CLASS, COMBOBOX_MESSAGE_CLASS, COMBOBOX_POPUP_CLASS, COMBOBOX_READONLY_CLASS, POPUP_BACKDROP_CLASS, asChildProp, cn } from "./utils.js";
import { Combobox, Select as Select$1 } from "@kitora/primitives/react";
import * as React from "react";
import { CheckIcon, ChevronDownIcon, ChevronUpIcon, LoaderCircleIcon, SearchIcon } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
import { hasNullItemLabel, resolveSelectedLabel } from "@kitora/primitives/core";
//#region src/select.tsx
const SearchContext = /* @__PURE__ */ React.createContext(null);
const VisibleContext = /* @__PURE__ */ React.createContext(null);
/** The text of a label, for filtering and for the search box's typeahead: a string or number as is, anything else by its value. */
const labelText = (label, value) => typeof label === "string" || typeof label === "number" ? String(label) : String(value ?? "");
const isGroup = (item) => typeof item === "object" && item !== null && "items" in item;
const entryValue = (item) => typeof item === "object" && item !== null && "value" in item ? item.value : item;
/** A list's values in order, groups flattened. */
const flatValues = (values) => values.flatMap((item) => isGroup(item) ? item.items : [item]);
/** `items` (a record, entries, or groups of entries) as the combobox's values, groups kept; a record's keys are its values. */
function searchValues(items) {
	if (items == null) return [];
	if (!Array.isArray(items)) return Object.keys(items);
	return items.map((item) => isGroup(item) ? {
		value: item.value,
		items: item.items.map(entryValue)
	} : entryValue(item));
}
/** A select root: the value, the open state, the form name. Renders no element. */
function Select({ searchable = false, filter, ...props }) {
	if (!searchable) return /* @__PURE__ */ jsx(Select$1.Root, { ...props });
	return /* @__PURE__ */ jsx(SearchableSelect, {
		...props,
		filter
	});
}
function SearchableSelect({ items, itemToStringLabel, isItemEqualToValue, filter, modal = true, actionsRef, id, children, ...props }) {
	const fallbackId = React.useId();
	const rootId = id ?? fallbackId;
	const values = React.useMemo(() => searchValues(items), [items]);
	const record = items != null && !Array.isArray(items);
	const equal = React.useCallback((a, b) => isItemEqualToValue ? a != null && b != null && isItemEqualToValue(a, b) : record ? a != null && b != null && String(a) === String(b) : Object.is(a, b), [isItemEqualToValue, record]);
	const labelOf = React.useCallback((value) => resolveSelectedLabel(value, items, itemToStringLabel), [items, itemToStringLabel]);
	const toText = React.useCallback((value) => labelText(labelOf(value), value), [labelOf]);
	const [trigger, setTrigger] = React.useState({
		id: void 0,
		label: void 0,
		labelledBy: void 0
	});
	const nullLabel = React.useMemo(() => hasNullItemLabel(items), [items]);
	const exact = !isItemEqualToValue && !record;
	const count = React.useMemo(() => flatValues(values).length, [values]);
	const readOnly = props.readOnly ?? false;
	const context = React.useMemo(() => ({
		labelOf,
		equal,
		exact,
		count,
		nullLabel,
		rootId,
		readOnly,
		trigger,
		setTrigger
	}), [
		labelOf,
		equal,
		exact,
		count,
		nullLabel,
		rootId,
		readOnly,
		trigger
	]);
	return /* @__PURE__ */ jsx(SearchContext.Provider, {
		value: context,
		children: /* @__PURE__ */ jsx(Combobox.Root, {
			...props,
			id: rootId,
			items: values,
			itemToStringLabel: toText,
			isItemEqualToValue: equal,
			filter,
			modal,
			actionsRef,
			autoHighlight: true,
			children
		})
	});
}
/** A group of items in the list, padded; a searchable select hides a group the query empties. Put a `SelectLabel` first to name it. */
function SelectGroup({ className, ...props }) {
	if (React.useContext(SearchContext)) return /* @__PURE__ */ jsx(Combobox.Group, {
		"data-slot": "select-group",
		className: cn("scroll-my-1 p-1 not-has-[[role=option]]:hidden", className),
		...props
	});
	return /* @__PURE__ */ jsx(Select$1.Group, {
		"data-slot": "select-group",
		className: cn("scroll-my-1 p-1", className),
		...props
	});
}
/** The chosen value inside the trigger (its label, or the placeholder in muted text while nothing is chosen). */
function SelectValue({ className, ...props }) {
	const search = React.useContext(SearchContext);
	if (search) return /* @__PURE__ */ jsx(SearchableValue, {
		...props,
		className,
		search
	});
	return /* @__PURE__ */ jsx(Select$1.Value, {
		"data-slot": "select-value",
		className: cn("flex flex-1 text-start data-placeholder:text-muted-foreground", className),
		...props
	});
}
/** A searchable select's value: `children` (a node, or a function of the value), else the chosen item's label (labels joined for `multiple`), else the placeholder. Renders a `<span>`. */
function SearchableValue({ className, placeholder, children, search, render: _render, ...props }) {
	return /* @__PURE__ */ jsx(Combobox.Value, { children: (value) => {
		const chosen = Array.isArray(value) ? value.length > 0 : value != null || search.nullLabel;
		const shown = typeof children === "function" ? children(value) : children != null ? children : !chosen ? placeholder : Array.isArray(value) ? value.map((v, i) => /* @__PURE__ */ jsxs(React.Fragment, { children: [i > 0 ? ", " : null, search.labelOf(v)] }, i)) : search.labelOf(value);
		return /* @__PURE__ */ jsx("span", {
			...props,
			"data-slot": "select-value",
			"data-placeholder": chosen ? void 0 : "",
			className: cn("flex flex-1 text-start data-placeholder:text-muted-foreground", className),
			children: shown
		});
	} });
}
const SELECT_TRIGGER_CLASS = "flex w-fit items-center justify-between gap-1.5 rounded-[var(--dk-select-radius,calc(var(--radius)*0.75))] border border-input bg-[color:var(--dk-select-bg,transparent)] shadow-[shadow:var(--dk-select-shadow,0_0_#0000)] py-2 ps-2.5 pe-2 text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:border-[color:var(--dk-select-focus-border,var(--ring))] focus-visible:ring-[length:var(--dk-select-ring-w,3px)] focus-visible:inset-shadow-[var(--dk-select-focus-line,0_0_#0000)] focus-visible:outline-hidden focus-visible:ring-[color:var(--dk-select-ring,color-mix(in_oklab,var(--ring)_50%,transparent))] disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[size=default]:h-[var(--dk-select-h-default,calc(var(--spacing)*8))] data-[size=lg]:h-[var(--dk-select-h-lg,calc(var(--spacing)*9))] data-[size=sm]:h-[var(--dk-select-h-sm,calc(var(--spacing)*7))] data-[size=sm]:rounded-[min(var(--dk-select-radius-sm,calc(var(--radius)*0.75)),10px)] data-placeholder:text-muted-foreground *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:bg-[color:var(--dk-select-bg,color-mix(in_oklab,var(--input)_30%,transparent))] dark:hover:bg-[color:var(--dk-select-hover,color-mix(in_oklab,var(--input)_50%,transparent))] dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";
/**
* The trigger's additions, each scoped to a state so a default trigger renders as before: read-only (`data-readonly`, the primitives set it with
* `aria-readonly`) takes the muted fill and drops the chevron; loading (`aria-busy`) shows a progress cursor.
*/
const SELECT_TRIGGER_STATE_CLASS = `${COMBOBOX_READONLY_CLASS} data-readonly:[&>[data-slot=select-icon]]:hidden aria-busy:cursor-progress`;
/** The chevron, or while `loading` a spinner in its place (decorative: `aria-busy` on the trigger says it). */
const triggerIcon = (loading) => loading ? /* @__PURE__ */ jsx(LoaderCircleIcon, { className: "pointer-events-none size-4 animate-spin text-muted-foreground motion-reduce:animate-none" }) : /* @__PURE__ */ jsx(ChevronDownIcon, { className: "pointer-events-none size-4 text-muted-foreground" });
/**
* The button that opens the popup: shows the chosen value and a chevron. `size="sm"` is the compact height, `size="lg"` the tall one. `loading` swaps
* the chevron for a spinner and sets `aria-busy` while the options are on their way; the trigger still opens (it can show what is already there).
*/
function SelectTrigger({ className, size = "default", loading = false, asChild, children, ...props }) {
	const search = React.useContext(SearchContext);
	const busy = loading ? {
		"aria-busy": true,
		"data-loading": ""
	} : null;
	if (search) return /* @__PURE__ */ jsx(SearchableTrigger, {
		...props,
		...busy,
		search,
		size,
		loading,
		className,
		asChild,
		children
	});
	return /* @__PURE__ */ jsxs(Select$1.Trigger, {
		"data-slot": "select-trigger",
		"data-size": size,
		className: cn(SELECT_TRIGGER_CLASS, SELECT_TRIGGER_STATE_CLASS, className),
		...busy,
		...props,
		...asChildProp(asChild, children),
		children: [asChild ? void 0 : children, asChild ? void 0 : /* @__PURE__ */ jsx(Select$1.Icon, {
			"data-slot": "select-icon",
			render: triggerIcon(loading)
		})]
	});
}
/** A searchable select's trigger: the combobox itself. It tells the popup its id and name, so the popup is named after it. */
function SearchableTrigger({ search, size, loading, className, asChild, children, ...props }) {
	const id = props.id ?? search.rootId;
	const label = props["aria-label"];
	const labelledBy = props["aria-labelledby"];
	const { setTrigger } = search;
	React.useLayoutEffect(() => setTrigger({
		id,
		label,
		labelledBy
	}), [
		setTrigger,
		id,
		label,
		labelledBy
	]);
	return /* @__PURE__ */ jsxs(Combobox.Trigger, {
		"data-slot": "select-trigger",
		"data-size": size,
		"data-readonly": search.readOnly ? "" : void 0,
		"aria-readonly": search.readOnly || void 0,
		className: cn(SELECT_TRIGGER_CLASS, SELECT_TRIGGER_STATE_CLASS, className),
		...props,
		id,
		...asChildProp(asChild, children),
		children: [asChild ? void 0 : children, asChild ? void 0 : /* @__PURE__ */ jsx(Combobox.Icon, {
			"data-slot": "select-icon",
			render: triggerIcon(loading)
		})]
	});
}
/** An overlay behind the popup (`backdrop` on `SelectContent` adds it). */
function SelectBackdrop({ className, ...props }) {
	return /* @__PURE__ */ jsx(Select$1.Backdrop, {
		"data-slot": "select-backdrop",
		className: cn(POPUP_BACKDROP_CLASS, className),
		...props
	});
}
/** What `SelectContent` hands a `SelectSearch` that leaves out its own placeholder or name. */
const SearchBoxDefaultsContext = /* @__PURE__ */ React.createContext({
	placeholder: "Search…",
	label: "Search"
});
/**
* The search box of a searchable select, as a part: put it as a direct child of `SelectContent` to replace the built-in one (always placed at the top
* of the popup, above the list) with your own class, placeholder or input props. `className` is the box's; `inputClassName` the `<input>`'s. Its
* placeholder and name default to `SelectContent`'s `searchPlaceholder` / `searchLabel`. In a select without `searchable` it renders nothing.
*/
function SelectSearch({ className, inputClassName, placeholder, "aria-label": ariaLabel, ...props }) {
	const search = React.useContext(SearchContext);
	const defaults = React.useContext(SearchBoxDefaultsContext);
	if (!search) return null;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "select-search",
		className: cn("relative flex shrink-0 items-center border-b border-border", className),
		children: [/* @__PURE__ */ jsx(SearchIcon, {
			"aria-hidden": "true",
			className: "pointer-events-none absolute start-2.5 size-4 text-muted-foreground"
		}), /* @__PURE__ */ jsx(Combobox.Input, {
			"aria-label": ariaLabel ?? (props["aria-labelledby"] ? void 0 : defaults.label),
			placeholder: placeholder ?? defaults.placeholder,
			className: cn("h-9 w-full min-w-0 bg-transparent ps-8 pe-2.5 text-sm outline-none placeholder:text-muted-foreground", inputClassName),
			...props
		})]
	});
}
/** Splits `SelectContent`'s children into the `SelectSearch` parts given directly in it (drawn above the list) and the rest (the list's content). */
function splitSearch(children) {
	const search = [];
	const rest = [];
	for (const child of React.Children.toArray(children)) if (React.isValidElement(child) && child.type === SelectSearch) search.push(child);
	else rest.push(child);
	return {
		search,
		rest
	};
}
/** The width `sheet="mobile"` turns the popup into a sheet below: Tailwind's `sm`. */
const SHEET_MOBILE_BELOW = 640;
/** Whether the viewport is narrower than `below` px, following resizes (false on the server and where `matchMedia` is missing). `null`: never. */
function useNarrowerThan(below) {
	const query = below === null ? null : `(max-width: ${below - .02}px)`;
	const subscribe = React.useCallback((notify) => {
		if (query === null || typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
		const list = window.matchMedia(query);
		list.addEventListener("change", notify);
		return () => list.removeEventListener("change", notify);
	}, [query]);
	const read = () => query !== null && typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(query).matches;
	return React.useSyncExternalStore(subscribe, read, () => false);
}
/**
* The popup as a bottom sheet: full width on the bottom edge, the top corners rounded, the drawer's fill, blur, shadow and corner (the `drawer` slot), a
* safe-area bottom pad, at most 80% of the viewport tall (the drawer's), sliding up from the bottom (no slide under reduced motion).
*/
const SHEET_POPUP_CLASS = "relative isolate z-50 flex max-h-[80dvh] w-full flex-col overflow-hidden rounded-t-[var(--dk-drawer-radius,calc(var(--radius)*1.25))] border-t bg-[color:var(--dk-drawer-bg,var(--popover))] [backdrop-filter:var(--dk-drawer-filter,none)] pb-[env(safe-area-inset-bottom)] text-popover-foreground shadow-[shadow:var(--dk-drawer-shadow,0_24px_48px_-12px_rgb(0_0_0/0.18))] duration-[calc(200ms*var(--dk-motion-time,1))] data-open:animate-in data-open:slide-in-from-bottom-full data-closed:animate-out data-closed:slide-out-to-bottom-full motion-reduce:animate-none";
/** The sheet's backdrop: the drawer's dim. */
const SHEET_BACKDROP_CLASS = "fixed inset-0 z-40 bg-[color:var(--dk-drawer-backdrop,color-mix(in_oklab,#000_10%,transparent))] duration-100 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 motion-reduce:animate-none";
/**
* A select's popup: portal, positioner and the list in an animated menu-look panel, with scroll arrows, an optional backdrop,
* a bottom sheet on small screens (`sheet`) and, for a searchable select, the search box and empty text.
*/
function SelectContent({ className, children, sheet, side = "bottom", sideOffset = 4, align = "center", alignOffset = 0, alignItemWithTrigger = true, container, backdrop = false, searchPlaceholder = "Search…", searchLabel = "Search", emptyText = "No results", positionerProps, listProps, scrollArrows = true, ...props }) {
	const search = React.useContext(SearchContext);
	const asSheet = useNarrowerThan(search || sheet === void 0 ? null : sheet === "mobile" ? SHEET_MOBILE_BELOW : sheet);
	if (search) {
		const parts = splitSearch(children);
		return /* @__PURE__ */ jsxs(Combobox.Portal, {
			container,
			children: [backdrop ? /* @__PURE__ */ jsx(Combobox.Backdrop, {
				"data-slot": "select-backdrop",
				className: POPUP_BACKDROP_CLASS
			}) : null, /* @__PURE__ */ jsx(Combobox.Positioner, {
				side,
				sideOffset,
				align: align === "center" ? "start" : align,
				alignOffset,
				...positionerProps,
				className: cn("isolate z-50 outline-none", positionerProps?.className),
				children: /* @__PURE__ */ jsxs(Combobox.Popup, {
					"data-slot": "select-content",
					"data-searchable": "",
					"aria-label": search.trigger.labelledBy ? void 0 : search.trigger.label,
					"aria-labelledby": search.trigger.labelledBy ?? (search.trigger.label ? void 0 : search.trigger.id),
					className: cn(COMBOBOX_POPUP_CLASS, className),
					...props,
					children: [
						/* @__PURE__ */ jsx(SearchBoxDefaultsContext.Provider, {
							value: {
								placeholder: searchPlaceholder,
								label: searchLabel
							},
							children: parts.search.length > 0 ? parts.search : /* @__PURE__ */ jsx(SelectSearch, {})
						}),
						/* @__PURE__ */ jsx(Combobox.Empty, {
							"data-slot": "select-empty",
							className: COMBOBOX_MESSAGE_CLASS,
							children: emptyText
						}),
						/* @__PURE__ */ jsx(SearchableList, {
							listProps,
							children: parts.rest
						})
					]
				})
			})]
		});
	}
	if (asSheet) return /* @__PURE__ */ jsxs(Select$1.Portal, {
		container,
		children: [/* @__PURE__ */ jsx(Select$1.Backdrop, {
			"data-slot": "select-backdrop",
			className: SHEET_BACKDROP_CLASS
		}), /* @__PURE__ */ jsx(Select$1.Positioner, {
			sheet: true,
			alignItemWithTrigger: false,
			...positionerProps,
			className: cn("isolate z-50 outline-none", positionerProps?.className),
			children: /* @__PURE__ */ jsxs(Select$1.Popup, {
				"data-slot": "select-content",
				"data-sheet": "",
				className: cn(SHEET_POPUP_CLASS, className),
				...props,
				children: [/* @__PURE__ */ jsx("div", {
					"aria-hidden": true,
					"data-slot": "select-sheet-handle",
					className: "mx-auto mt-3 mb-1 h-1 w-[100px] shrink-0 rounded-full bg-[color:var(--dk-drawer-handle-bg,var(--muted))] [display:var(--dk-drawer-handle,block)]"
				}), /* @__PURE__ */ jsx(Select$1.List, {
					"data-slot": "select-list",
					...listProps,
					className: cn("min-h-0 flex-1 overflow-y-auto p-1", listProps?.className),
					children
				})]
			})
		})]
	});
	return /* @__PURE__ */ jsxs(Select$1.Portal, {
		container,
		children: [backdrop ? /* @__PURE__ */ jsx(SelectBackdrop, {}) : null, /* @__PURE__ */ jsx(Select$1.Positioner, {
			side,
			sideOffset,
			align,
			alignOffset,
			alignItemWithTrigger,
			...positionerProps,
			className: cn("isolate z-50 outline-none", positionerProps?.className),
			children: /* @__PURE__ */ jsxs(Select$1.Popup, {
				"data-slot": "select-content",
				className: cn("relative isolate z-50 flex max-h-(--available-height) w-(--anchor-width) min-w-36 origin-(--transform-origin) flex-col overflow-hidden rounded-[var(--dk-menu-radius,calc(var(--radius)*1.25))] bg-[color:var(--dk-menu-bg,var(--popover))] [backdrop-filter:var(--dk-menu-filter,none)] text-popover-foreground shadow-[shadow:var(--dk-menu-shadow,0_2px_4px_-1px_rgb(0_0_0/0.06),0_4px_8px_-2px_rgb(0_0_0/0.06))] ring-1 ring-foreground/10 duration-100 data-[side=none]:max-h-none data-[side=none]:min-w-(--anchor-width) data-[side=none]:animate-none data-[side=none]:transition-none data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-start-2 data-[side=inline-start]:slide-in-from-end-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:[--tw-enter-scale:var(--dk-motion-scale,0.95)] [--tw-animation-duration:var(--dk-motion-duration)] [--tw-ease:var(--dk-motion-ease)] motion-reduce:[--tw-animation-duration:0ms] data-closed:animate-out data-closed:fade-out-0 data-closed:[--tw-exit-scale:var(--dk-motion-scale,0.95)]", className),
				...props,
				children: [
					scrollArrows ? /* @__PURE__ */ jsx(SelectScrollUpButton, {}) : null,
					/* @__PURE__ */ jsx(Select$1.List, {
						"data-slot": "select-list",
						...listProps,
						className: cn("min-h-0 flex-1 overflow-y-auto p-1", listProps?.className),
						children
					}),
					scrollArrows ? /* @__PURE__ */ jsx(SelectScrollDownButton, {}) : null
				]
			})
		})]
	});
}
/** The list of a searchable popup; on opening it scrolls the chosen item into view, as a select's popup shows its value. */
function SearchableList({ children, listProps }) {
	const list = React.useRef(null);
	React.useLayoutEffect(() => {
		list.current?.querySelector("[role=option][aria-selected=true]")?.scrollIntoView?.({ block: "nearest" });
	}, []);
	return /* @__PURE__ */ jsx(Combobox.List, {
		ref: list,
		"data-slot": "select-list",
		...listProps,
		className: cn(COMBOBOX_LIST_CLASS, listProps?.className),
		children: /* @__PURE__ */ jsx(VisibleItems, { children })
	});
}
/** Hands the items the values the query leaves (the root's filter, through `useFilteredItems`), so the ones it drops render nothing. */
function VisibleItems({ children }) {
	const search = React.useContext(SearchContext);
	const filtered = Combobox.useFilteredItems();
	const value = React.useMemo(() => {
		const left = flatValues(filtered);
		const equal = search?.equal ?? Object.is;
		const set = new Set(left);
		return {
			has: search?.exact ? (v) => set.has(v) : (v) => set.has(v) || left.some((f) => equal(f, v)),
			filtering: search !== null && left.length < search.count
		};
	}, [filtered, search]);
	return /* @__PURE__ */ jsx(VisibleContext.Provider, {
		value,
		children
	});
}
/** A group's heading (a `Select.GroupLabel`). */
function SelectLabel({ className, ...props }) {
	if (React.useContext(SearchContext)) return /* @__PURE__ */ jsx(Combobox.GroupLabel, {
		"data-slot": "select-label",
		className: cn("ps-[var(--dk-menu-check-pl,calc(var(--spacing)*1.5))] pe-1.5 py-1 text-xs text-muted-foreground", className),
		...props
	});
	return /* @__PURE__ */ jsx(Select$1.GroupLabel, {
		"data-slot": "select-label",
		className: cn("ps-[var(--dk-menu-check-pl,calc(var(--spacing)*1.5))] pe-1.5 py-1 text-xs text-muted-foreground", className),
		...props
	});
}
/** One option. On a coarse pointer (a finger) it is at least 44px tall, the touch target size; a mouse keeps today's ~28px row. */
const SELECT_ITEM_CLASS = "relative flex w-full cursor-default items-center gap-1.5 rounded-[var(--dk-menu-item-radius,calc(var(--radius)*0.75))] py-1 ps-[var(--dk-menu-check-pl,calc(var(--spacing)*1.5))] pe-[var(--dk-menu-check-pr,calc(var(--spacing)*8))] text-sm pointer-coarse:min-h-11 outline-hidden select-none data-highlighted:bg-[color:var(--dk-menu-hl-bg,var(--accent))] data-highlighted:text-[color:var(--dk-menu-hl-fg,var(--accent-foreground))] not-data-[variant=destructive]:data-highlighted:**:text-[color:var(--dk-menu-hl-fg,var(--accent-foreground))] data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";
/** An option's text: a long one wraps inside the list (as wide as the field) instead of being cut off unread. */
const OPTION_TEXT_CLASS = "flex min-w-0 flex-1 gap-2 [overflow-wrap:anywhere]";
const ITEM_CHECK = /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute start-[var(--dk-menu-check-left,auto)] end-[var(--dk-menu-check-right,calc(var(--spacing)*2))] flex size-4 items-center justify-center" });
/** One option in the list: its text and a check mark at the end while it is chosen. A searchable select drops an item the query filters out. */
function SelectItem({ className, children, ...props }) {
	const search = React.useContext(SearchContext);
	const visible = React.useContext(VisibleContext);
	if (search) {
		if (visible && !visible.has(props.value)) return null;
		const label = props.label ?? labelText(search.labelOf(props.value), props.value);
		return /* @__PURE__ */ jsxs(Combobox.Item, {
			"data-slot": "select-item",
			className: cn(SELECT_ITEM_CLASS, className),
			...props,
			label,
			children: [/* @__PURE__ */ jsx("span", {
				className: OPTION_TEXT_CLASS,
				children
			}), /* @__PURE__ */ jsx(Combobox.ItemIndicator, {
				render: ITEM_CHECK,
				children: /* @__PURE__ */ jsx(CheckIcon, { className: "pointer-events-none" })
			})]
		});
	}
	return /* @__PURE__ */ jsxs(Select$1.Item, {
		"data-slot": "select-item",
		className: cn(SELECT_ITEM_CLASS, className),
		...props,
		children: [/* @__PURE__ */ jsx(Select$1.ItemText, {
			className: OPTION_TEXT_CLASS,
			children
		}), /* @__PURE__ */ jsx(Select$1.ItemIndicator, {
			render: /* @__PURE__ */ jsx("span", { className: "pointer-events-none absolute start-[var(--dk-menu-check-left,auto)] end-[var(--dk-menu-check-right,calc(var(--spacing)*2))] flex size-4 items-center justify-center" }),
			children: /* @__PURE__ */ jsx(CheckIcon, { className: "pointer-events-none" })
		})]
	});
}
/** A hairline between groups of items; hidden while a search query filters the list. */
function SelectSeparator({ className, ...props }) {
	const searching = React.useContext(SearchContext) !== null;
	const visible = React.useContext(VisibleContext);
	if (searching && visible?.filtering) return null;
	if (searching) return /* @__PURE__ */ jsx(Combobox.Separator, {
		"data-slot": "select-separator",
		className: cn("pointer-events-none -mx-1 my-1 h-px bg-border", className),
		...props
	});
	return /* @__PURE__ */ jsx(Select$1.Separator, {
		"data-slot": "select-separator",
		className: cn("pointer-events-none -mx-1 my-1 h-px bg-border", className),
		...props
	});
}
/** Shows while the list can scroll up; hold the pointer on it to scroll. */
function SelectScrollUpButton({ className, ...props }) {
	return /* @__PURE__ */ jsx(Select$1.ScrollUpArrow, {
		"data-slot": "select-scroll-up-button",
		className: cn("top-0 z-10 flex w-full cursor-default items-center justify-center bg-[color:var(--dk-menu-bg,var(--popover))] py-1 [&_svg:not([class*='size-'])]:size-4", className),
		...props,
		children: /* @__PURE__ */ jsx(ChevronUpIcon, {})
	});
}
/** Shows while the list can scroll down; hold the pointer on it to scroll. */
function SelectScrollDownButton({ className, ...props }) {
	return /* @__PURE__ */ jsx(Select$1.ScrollDownArrow, {
		"data-slot": "select-scroll-down-button",
		className: cn("bottom-0 z-10 flex w-full cursor-default items-center justify-center bg-[color:var(--dk-menu-bg,var(--popover))] py-1 [&_svg:not([class*='size-'])]:size-4", className),
		...props,
		children: /* @__PURE__ */ jsx(ChevronDownIcon, {})
	});
}
//#endregion
export { Select, SelectBackdrop, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSearch, SelectSeparator, SelectTrigger, SelectValue };
