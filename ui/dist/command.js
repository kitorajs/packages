"use client";
import { cn } from "./utils.js";
import { TruncatedText } from "./truncate.js";
import { InputGroup, InputGroupAddon } from "./input-group.js";
import { Autocomplete, useIsoLayoutEffect } from "@kitora/primitives/react";
import * as React from "react";
import { CheckIcon, SearchIcon } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/command.tsx
const CommandContext = /* @__PURE__ */ React.createContext(null);
/** The enclosing `Command`'s state, for a part of your own; `part` names the caller in the error thrown outside a `Command`. */
function useCommandContext(part) {
	const context = React.useContext(CommandContext);
	if (!context) throw new Error(`kitora: <${part}> must be used within <Command>.`);
	return context;
}
/** The group a row is in (its id), so the group can count its listed rows; `forceMount` on the group lists every row in it. */
const CommandGroupContext = /* @__PURE__ */ React.createContext(null);
/** The row a description is in: the description gives the row its id for `aria-describedby`. */
const CommandItemContext = /* @__PURE__ */ React.createContext(null);
/**
* Which rows are listed and which `CommandLoading` rows are mounted, outside React state so a row's report does not re-render every other row: a group subscribes to
* its own count, `CommandEmpty` to the total. A row reports in a layout effect, so the counts are right before the browser paints.
*/
var CommandStore = class {
	listed = /* @__PURE__ */ new Map();
	loading = /* @__PURE__ */ new Map();
	listeners = /* @__PURE__ */ new Set();
	subscribe = (listener) => {
		this.listeners.add(listener);
		return () => this.listeners.delete(listener);
	};
	emit() {
		for (const listener of this.listeners) listener();
	}
	report(id, group, listed) {
		const had = this.listed.has(id);
		if (listed && (!had || this.listed.get(id) !== group)) this.listed.set(id, group);
		else if (!listed && had) this.listed.delete(id);
		else return;
		this.emit();
	}
	remove(id) {
		if (this.listed.delete(id)) this.emit();
	}
	count = () => this.listed.size;
	countIn(group) {
		let total = 0;
		for (const owner of this.listed.values()) if (owner === group) total += 1;
		return total;
	}
	/** A `CommandLoading` row is mounted (or its label changed); `null` when it unmounts. */
	setLoading(id, label) {
		if (label === null) {
			if (!this.loading.delete(id)) return;
		} else {
			if (this.loading.get(id) === label) return;
			this.loading.set(id, label);
		}
		this.emit();
	}
	isLoading = () => this.loading.size > 0;
	/** What the status region announces: the label of the newest mounted `CommandLoading`, or nothing. */
	loadingLabel = () => {
		let label = "";
		for (const value of this.loading.values()) label = value;
		return label;
	};
};
/** The text of a React node (strings and numbers, through elements' children): a row's value when it gives none, as cmdk took its text content. */
function nodeText(node) {
	if (node == null || typeof node === "boolean") return "";
	if (typeof node === "string" || typeof node === "number") return String(node);
	if (Array.isArray(node)) return node.map(nodeText).join("");
	if (React.isValidElement(node)) return nodeText(node.props.children);
	return "";
}
/** A command menu: a search field over a filtered list of runnable rows, with cmdk's API on the primitives' Autocomplete. For a modal palette use the overlay kit's `CommandPalette`. */
function Command({ className, children, label, shouldFilter = true, filter, value, defaultValue, onValueChange, loop = false, disablePointerSelection = false, ...props }) {
	const [searchState, setSearchState] = React.useState("");
	const [store] = React.useState(() => new CommandStore());
	const inputControl = React.useRef(null);
	const [defaultHighlight, setDefaultHighlight] = React.useState(defaultValue);
	const collator = Autocomplete.useFilter();
	const score = React.useMemo(() => {
		if (filter) return filter;
		return (rowValue, search, keywords) => collator.contains(rowValue, search) || (keywords ?? []).some((keyword) => collator.contains(keyword, search)) ? 1 : 0;
	}, [filter, collator]);
	const search = searchState.trim();
	const context = React.useMemo(() => ({
		search,
		filtering: shouldFilter && search !== "",
		score,
		store,
		inputControl,
		setSearch: setSearchState,
		label
	}), [
		search,
		shouldFilter,
		score,
		store,
		label
	]);
	const handleSearchChange = (next, details) => {
		if (details.reason === "item-press") return;
		const control = inputControl.current;
		if (!control?.controlled) setSearchState(next);
		control?.onValueChange?.(next);
	};
	const handleHighlight = (highlighted, details) => {
		if (details.reason !== "none") setDefaultHighlight(void 0);
		onValueChange?.(highlighted == null ? "" : String(highlighted));
	};
	return /* @__PURE__ */ jsx(CommandContext.Provider, {
		value: context,
		children: /* @__PURE__ */ jsx("div", {
			"data-slot": "command",
			className: cn("flex size-full flex-col overflow-hidden rounded-[var(--dk-command-radius,calc(var(--radius)*1.25))]! bg-[color:var(--dk-command-bg,var(--popover))] [backdrop-filter:var(--dk-command-filter,none)] p-1 text-popover-foreground", className),
			...props,
			children: /* @__PURE__ */ jsxs(Autocomplete.Root, {
				inline: true,
				filter: null,
				autoHighlight: "always",
				keepHighlight: true,
				homeEndKeys: true,
				loopFocus: loop,
				highlightItemOnHover: !disablePointerSelection,
				highlightedValue: value ?? defaultHighlight,
				value: searchState,
				onValueChange: handleSearchChange,
				onItemHighlighted: handleHighlight,
				children: [children, /* @__PURE__ */ jsx(CommandLoadingStatus, {})]
			})
		})
	});
}
/** The command menu's search field, with a search icon; its text filters the rows. */
function CommandInput({ className, value, onValueChange, ...props }) {
	const { inputControl, setSearch, label } = useCommandContext("CommandInput");
	const controlled = value !== void 0;
	useIsoLayoutEffect(() => {
		inputControl.current = {
			controlled,
			onValueChange
		};
	});
	useIsoLayoutEffect(() => {
		if (value !== void 0) setSearch(value);
	}, [value, setSearch]);
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "command-input-wrapper",
		className: "p-1 pb-0",
		children: /* @__PURE__ */ jsxs(InputGroup, {
			className: "h-8! rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))]! border-input/30 bg-input/30 shadow-none! *:data-[slot=input-group-addon]:ps-2!",
			children: [/* @__PURE__ */ jsx(Autocomplete.Input, {
				"data-slot": "command-input",
				"aria-label": props["aria-labelledby"] === void 0 ? label : void 0,
				className: cn("w-full text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50", className),
				...props
			}), /* @__PURE__ */ jsx(InputGroupAddon, { children: /* @__PURE__ */ jsx(SearchIcon, { className: "size-4 shrink-0 opacity-50" }) })]
		})
	});
}
/** The command menu's scrolling list of rows (`role="listbox"`). */
function CommandList({ className, label = "Suggestions", ...props }) {
	return /* @__PURE__ */ jsx(Autocomplete.List, {
		"data-slot": "command-list",
		"aria-label": label,
		className: cn("no-scrollbar max-h-72 scroll-py-1 overflow-x-hidden overflow-y-auto outline-none", className),
		...props
	});
}
/** Shown while no row is listed (nothing matches the search, or there are no rows), and not while a `CommandLoading` is mounted. */
function CommandEmpty({ className, ...props }) {
	const { store } = useCommandContext("CommandEmpty");
	const count = React.useSyncExternalStore(store.subscribe, store.count, store.count);
	const loading = React.useSyncExternalStore(store.subscribe, store.isLoading, store.isLoading);
	if (count > 0 || loading) return null;
	return /* @__PURE__ */ jsx("div", {
		role: "presentation",
		"data-slot": "command-empty",
		className: cn("py-6 text-center text-sm", className),
		...props
	});
}
/** The polite live region the root keeps outside the list: it announces a mounted `CommandLoading`'s `label` (a status may not sit inside a listbox). */
function CommandLoadingStatus() {
	const { store } = useCommandContext("Command");
	const label = React.useSyncExternalStore(store.subscribe, store.loadingLabel, store.loadingLabel);
	return /* @__PURE__ */ jsx(Autocomplete.Status, {
		"data-slot": "command-status",
		className: "sr-only",
		children: label
	});
}
/**
* A "Loading…" row for results that are on their way (a search that loads). While it is mounted `CommandEmpty` stays hidden, and its `label` is announced politely
* by the root's status region (the visible row itself is presentational: the list may own only options and groups). `children` replace the visible text (a spinner).
*/
function CommandLoading({ className, label = "Loading…", children, ...props }) {
	const { store } = useCommandContext("CommandLoading");
	const id = React.useId();
	useIsoLayoutEffect(() => {
		store.setLoading(id, label);
	}, [
		store,
		id,
		label
	]);
	useIsoLayoutEffect(() => () => store.setLoading(id, null), [store, id]);
	return /* @__PURE__ */ jsx("div", {
		role: "presentation",
		"data-slot": "command-loading",
		className: cn("flex items-center justify-center gap-2 py-6 text-center text-sm text-muted-foreground [&_svg:not([class*='size-'])]:size-4", className),
		...props,
		children: children ?? label
	});
}
/** A group of command rows under an optional heading; hides while the search leaves none of its rows. */
function CommandGroup({ className, heading, forceMount = false, value, children, ...props }) {
	const { store, filtering } = useCommandContext("CommandGroup");
	const id = React.useId();
	const getCount = React.useCallback(() => store.countIn(id), [store, id]);
	const count = React.useSyncExternalStore(store.subscribe, getCount, getCount);
	const groupContext = React.useMemo(() => ({
		id,
		forceMount
	}), [id, forceMount]);
	const hidden = filtering && !forceMount && count === 0;
	return /* @__PURE__ */ jsxs(Autocomplete.Group, {
		"data-slot": "command-group",
		"data-value": value,
		hidden: hidden || void 0,
		className: cn("overflow-hidden p-1 text-foreground", className),
		...props,
		children: [heading ? /* @__PURE__ */ jsx(Autocomplete.GroupLabel, {
			"data-slot": "command-group-heading",
			className: "px-2 py-1.5 text-xs font-medium text-muted-foreground",
			children: heading
		}) : null, /* @__PURE__ */ jsx(CommandGroupContext.Provider, {
			value: groupContext,
			children
		})]
	});
}
/**
* A rule between groups: presentational (a listbox may own only options and groups, so a `role="separator"` here is reported by axe as aria-required-children).
* It hides while the user is searching unless `alwaysRender` is set.
*/
function CommandSeparator({ className, alwaysRender = false, ...props }) {
	const { search } = useCommandContext("CommandSeparator");
	if (search !== "" && !alwaysRender) return null;
	return /* @__PURE__ */ jsx("div", {
		role: "none",
		"data-slot": "command-separator",
		className: cn("-mx-1 h-px bg-border", className),
		...props
	});
}
/** One runnable row of the command menu; hidden while it does not match the search. */
function CommandItem({ className, children, value: valueProp, keywords, onSelect, disabled = false, forceMount: forceMountProp = false, onClick, ...props }) {
	const { search, filtering, score, store } = useCommandContext("CommandItem");
	const group = React.useContext(CommandGroupContext);
	const id = React.useId();
	const value = (valueProp ?? nodeText(children)).trim();
	const listed = forceMountProp || (group?.forceMount ?? false) || !filtering || score(value, search, keywords) > 0;
	const groupId = group?.id ?? null;
	useIsoLayoutEffect(() => {
		store.report(id, groupId, listed);
	}, [
		store,
		id,
		groupId,
		listed
	]);
	useIsoLayoutEffect(() => () => store.remove(id), [store, id]);
	const [descriptionId, setDescriptionId] = React.useState(void 0);
	const itemContext = React.useMemo(() => ({ setDescriptionId }), []);
	if (!listed) return null;
	return /* @__PURE__ */ jsx(CommandItemContext.Provider, {
		value: itemContext,
		children: /* @__PURE__ */ jsxs(Autocomplete.Item, {
			"data-slot": "command-item",
			"data-value": value,
			value,
			label: value,
			disabled,
			"aria-describedby": descriptionId,
			onClick: (event) => {
				onClick?.(event);
				if (!disabled) onSelect?.(value);
			},
			render: (renderProps, state) => /* @__PURE__ */ jsx("div", {
				...renderProps,
				"aria-selected": state.highlighted,
				"data-selected": state.highlighted ? "true" : void 0
			}),
			className: cn("group/command-item relative flex cursor-default items-center gap-2 rounded-[var(--dk-command-item-radius,calc(var(--radius)*0.75))] px-2 py-1.5 text-sm outline-hidden select-none in-data-[slot=dialog-content]:rounded-lg! data-disabled:pointer-events-none data-disabled:opacity-50 data-selected:bg-muted data-selected:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-selected:*:[svg]:text-foreground", className),
			...props,
			children: [children, /* @__PURE__ */ jsx(CheckIcon, { className: "ms-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" })]
		})
	});
}
/** A row's muted second line (a detail, a disabled row's reason). It is the row's description (`aria-describedby`) and left out of its name. */
function CommandItemDescription({ className, id: idProp, ...props }) {
	const item = React.useContext(CommandItemContext);
	if (!item) throw new Error("kitora: <CommandItemDescription> must be used within <CommandItem>.");
	const generatedId = React.useId();
	const id = idProp ?? generatedId;
	const { setDescriptionId } = item;
	useIsoLayoutEffect(() => {
		setDescriptionId(id);
		return () => setDescriptionId(void 0);
	}, [id, setDescriptionId]);
	const { children, ...rest } = props;
	return /* @__PURE__ */ jsx("span", {
		id,
		"aria-hidden": true,
		"data-slot": "command-item-description",
		className: cn("block text-xs text-muted-foreground", className),
		...rest,
		children: /* @__PURE__ */ jsx(TruncatedText, {
			measure: "rest",
			className: "block",
			children
		})
	});
}
/** A row's keyboard shortcut hint, at the row's end. */
function CommandShortcut({ className, ...props }) {
	return /* @__PURE__ */ jsx("span", {
		"data-slot": "command-shortcut",
		className: cn("ms-auto text-xs tracking-widest text-muted-foreground group-data-selected/command-item:text-foreground", className),
		...props
	});
}
//#endregion
export { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandItemDescription, CommandList, CommandLoading, CommandSeparator, CommandShortcut, useCommandContext };
