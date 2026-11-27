"use client";
import { groupRows } from "../core/model.js";
import { useListbox } from "../react/listbox.js";
import { cn, groupLabelClass, markClass, mutedClass, rowClass } from "./styles.js";
import { useCollectionsMessages } from "./messages.js";
import { CheckBox, CheckIcon, ItemContent } from "./parts.js";
import { Fragment, createContext, useContext } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/listbox.tsx
const ListboxContext = /* @__PURE__ */ createContext(null);
const OptionContext = /* @__PURE__ */ createContext(null);
function useListboxContext(part) {
	const ctx = useContext(ListboxContext);
	if (!ctx) throw new Error(`<Listbox.${part}> must be rendered inside <Listbox.Root>.`);
	return ctx;
}
/** Default scroll height of a listbox (10 rows). */
const DEFAULT_HEIGHT = 280;
/** The scrolling `role="listbox"` element; owns the state and hands it to the parts. */
function ListboxRoot({ id, height = DEFAULT_HEIGHT, rowHeight = 28, className, classNames = {}, style, children, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, ...options }) {
	const api = useListbox({
		...options,
		rowHeight
	});
	const empty = api.options.length === 0;
	const ctx = {
		idPrefix: api.idPrefix,
		selectionMode: api.selectionMode,
		virtual: api.virtual,
		empty,
		classNames,
		optionProps: (row) => api.optionProps(asTyped(row, api.options)),
		optionState: (row) => api.optionState(asTyped(row, api.options))
	};
	return /* @__PURE__ */ jsx("div", {
		...api.rootProps,
		id,
		"aria-label": ariaLabel,
		"aria-labelledby": ariaLabelledBy,
		"data-empty": empty ? "" : void 0,
		className: cn("overflow-auto overscroll-contain rounded-lg border border-border bg-background p-1 text-[13px] outline-none", classNames.root, className),
		style: {
			maxHeight: height,
			...style
		},
		children: /* @__PURE__ */ jsxs(ListboxContext.Provider, {
			value: ctx,
			children: [
				api.virtual ? /* @__PURE__ */ jsx("div", {
					"aria-hidden": "true",
					style: { height: api.range.before }
				}) : null,
				typeof children === "function" ? children({
					rows: api.visibleRows,
					options: api.options,
					selected: api.selected
				}) : children,
				api.virtual ? /* @__PURE__ */ jsx("div", {
					"aria-hidden": "true",
					style: { height: api.range.after }
				}) : null
			]
		})
	});
}
/** Finds the typed row for a part's base-typed row by its roving index (the same object the hook built). */
function asTyped(row, options) {
	const typed = options[row.index];
	if (!typed || typed.key !== row.key) throw new Error(`Listbox: row "${row.key}" is not one of this listbox's rows.`);
	return typed;
}
/** Wraps each section's options in `role="group"` with its heading and a separator (flat in a virtual window). */
function ListboxGroups({ rows, renderOption, renderHeader }) {
	const { idPrefix, virtual, classNames } = useListboxContext("Groups");
	const msg = useCollectionsMessages();
	return groupRows(rows, !virtual).map((block) => {
		const options = block.rows.map((row) => /* @__PURE__ */ jsx(Fragment, { children: renderOption(row) }, row.key));
		if (block.section === null) return /* @__PURE__ */ jsx(Fragment, { children: options }, block.key);
		const label = block.section.label;
		const headingId = `${idPrefix}-${block.key}`;
		return /* @__PURE__ */ jsxs("div", {
			role: "group",
			"aria-labelledby": label ? headingId : void 0,
			"aria-label": label ? void 0 : msg.group,
			className: classNames.group,
			children: [
				block.first ? null : /* @__PURE__ */ jsx("div", {
					"aria-hidden": "true",
					"data-separator": "",
					className: cn("-mx-1 my-1 h-px bg-border", classNames.separator)
				}),
				label ? /* @__PURE__ */ jsx("div", {
					id: headingId,
					role: "presentation",
					className: cn(groupLabelClass, classNames.header),
					children: renderHeader ? renderHeader(block.section) : label
				}) : null,
				options
			]
		}, block.key);
	});
}
/** One `role="option"` row with the roving, selection and `data-*` attributes. */
function ListboxOption({ row, className, children }) {
	const ctx = useListboxContext("Option");
	const state = ctx.optionState(row);
	return /* @__PURE__ */ jsx("div", {
		...ctx.optionProps(row),
		className: cn(rowClass, ctx.selectionMode === "single" && "pe-7", ctx.classNames.option, className),
		children: /* @__PURE__ */ jsx(OptionContext.Provider, {
			value: state,
			children: typeof children === "function" ? children(state) : children
		})
	});
}
/** The selection mark of the enclosing option: a trailing check (single) or a leading checkbox (multiple). */
function ListboxIndicator({ className }) {
	const ctx = useListboxContext("Indicator");
	const state = useContext(OptionContext);
	if (!state) throw new Error("<Listbox.Indicator> must be rendered inside <Listbox.Option>.");
	if (state.multiple) return /* @__PURE__ */ jsx("span", {
		className: cn("contents", ctx.classNames.indicator, className),
		children: /* @__PURE__ */ jsx(CheckBox, { state: state.selected ? "checked" : "unchecked" })
	});
	return state.selected ? /* @__PURE__ */ jsx(CheckIcon, { className: cn("absolute end-2", markClass, ctx.classNames.indicator, className) }) : null;
}
/** Shown only when the listbox has no options. */
function ListboxEmpty({ className, children }) {
	const ctx = useListboxContext("Empty");
	if (!ctx.empty) return null;
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex h-7 items-center px-2 text-[12px]", mutedClass, ctx.classNames.empty, className),
		children
	});
}
/** The convenience preset: Root + Empty + Groups + Option (Indicator + `ItemContent`), nothing else. */
function ListboxPreset({ renderItem, emptyText: emptyTextProp, ...root }) {
	const msg = useCollectionsMessages();
	const emptyText = emptyTextProp ?? msg.noItems;
	return /* @__PURE__ */ jsx(ListboxRoot, {
		...root,
		children: ({ rows }) => /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(ListboxEmpty, { children: emptyText }), /* @__PURE__ */ jsx(ListboxGroups, {
			rows,
			renderOption: (row) => /* @__PURE__ */ jsx(ListboxOption, {
				row,
				children: (state) => /* @__PURE__ */ jsxs(Fragment$1, { children: [
					state.multiple ? /* @__PURE__ */ jsx(ListboxIndicator, {}) : null,
					renderItem ? renderItem(row.item, {
						selected: state.selected,
						disabled: state.disabled,
						query: ""
					}) : /* @__PURE__ */ jsx(ItemContent, {
						item: row.item,
						query: ""
					}),
					state.multiple ? null : /* @__PURE__ */ jsx(ListboxIndicator, {})
				] })
			})
		})] })
	});
}
/** `<Listbox …/>` is the preset; `Listbox.Root` / `.Groups` / `.Option` / `.Indicator` / `.Empty` are the parts it is built from. */
const Listbox = /* @__PURE__ */ Object.assign(ListboxPreset, {
	Root: ListboxRoot,
	Groups: ListboxGroups,
	Option: ListboxOption,
	Indicator: ListboxIndicator,
	Empty: ListboxEmpty
});
//#endregion
export { Listbox, ListboxEmpty, ListboxGroups, ListboxIndicator, ListboxOption, ListboxRoot };
