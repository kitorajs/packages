"use client";
import { groupRows } from "../core/model.js";
import { overlayZIndex } from "../react/popup.js";
import { cn, groupLabelClass, markClass, rowClass, surfaceClass } from "./styles.js";
import { useCollectionsMessages } from "./messages.js";
import { CheckBox, CheckIcon, ItemContent, PlusIcon, SpinnerIcon } from "./parts.js";
import { VirtualHeading, VirtualRows, rowSize } from "./virtual-options.js";
import { Children, useRef } from "react";
import { Combobox } from "@kitora/primitives/react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/combo-parts.tsx
/** What the "Create …" row's entry in the primitives' `items` is, and the action row's: no item of a host's collection has either id. */
const CREATE_VALUE = "\0collections:create";
/** What the action row's entry in the primitives' `items` is. */
const ACTION_VALUE = "\0collections:action";
/**
* The primitives' `items` for the rows the kit lists: the ids of the options, then the "Create …" row, then the action row (ids, like the values the items carry, so the root's
* selected index, highlight and `onItemHighlighted` speak in the kit's ids), and `label`, the `itemToStringLabel` that gives an id its text.
*/
function comboEntries(options, create, action) {
	const labels = new Map(options.map((row) => [row.item.id, row.item.label]));
	return {
		ids: [
			...options.map((row) => row.item.id),
			...create ? [CREATE_VALUE] : [],
			...action ? [ACTION_VALUE] : []
		],
		label: (id) => labels.get(id) ?? ""
	};
}
/** `ids` as a list that keeps its identity while its members stay the same (the primitives root compares the value by identity: a new array each render reads as a change). */
function useStableIds(ids) {
	const kept = useRef([]);
	if (kept.current.length !== ids.length || kept.current.some((id, index) => id !== ids[index])) kept.current = [...ids];
	return kept.current;
}
/** A press on the popup must not take focus from the input. */
function keepInputFocus(event) {
	event.preventDefault();
}
/** The anchored popup and its `role="listbox"`: placed against the input group (or `anchor`), as wide as it, in the overlay paint band. */
function ComboPopup({ popupHeight, popupClassName, listClassName, className, labelledBy, label, busy = false, anchor, children }) {
	const style = { maxHeight: popupHeight };
	return /* @__PURE__ */ jsx(Combobox.Portal, { children: /* @__PURE__ */ jsx(Combobox.Positioner, {
		"data-collections-popup": "",
		className: popupClassName,
		anchor: anchor ?? void 0,
		side: "bottom",
		align: "start",
		sideOffset: 4,
		style: {
			zIndex: overlayZIndex(),
			minWidth: "var(--anchor-width)"
		},
		children: /* @__PURE__ */ jsx(Combobox.Popup, {
			className: "contents",
			onPointerDown: keepInputFocus,
			onMouseDown: keepInputFocus,
			children: /* @__PURE__ */ jsx(Combobox.List, {
				"aria-labelledby": labelledBy,
				"aria-label": labelledBy ? void 0 : label,
				"aria-busy": busy || void 0,
				className: cn(surfaceClass, listClassName, className),
				style,
				children
			})
		})
	}) });
}
/** An option row: the kit's row look, the highlight on `data-highlighted`. */
const OPTION_CLASS = "data-[highlighted]:bg-[color:var(--dk-menu-hl-bg,var(--accent))] data-[highlighted]:text-[color:var(--dk-menu-hl-fg,var(--accent-foreground))]";
function Option({ row, selected, query, mark, renderItem, virtual, optionCount }) {
	const disabled = row.item.disabled === true;
	const place = virtual ? {
		index: row.index,
		"aria-setsize": optionCount,
		"aria-posinset": row.index + 1,
		style: rowSize(virtual.config)
	} : null;
	return /* @__PURE__ */ jsxs(Combobox.Item, {
		value: row.item.id,
		label: row.item.label,
		disabled,
		...place,
		className: cn(rowClass, mark === "check" && "pe-7", OPTION_CLASS),
		children: [
			mark === "checkbox" ? /* @__PURE__ */ jsx(CheckBox, { state: selected ? "checked" : "unchecked" }) : null,
			renderItem ? renderItem(row.item, {
				selected,
				disabled,
				query
			}) : /* @__PURE__ */ jsx(ItemContent, {
				item: row.item,
				query
			}),
			mark === "check" ? /* @__PURE__ */ jsx(Combobox.ItemIndicator, {
				render: /* @__PURE__ */ jsx("span", { className: "absolute end-2 grid place-items-center" }),
				children: /* @__PURE__ */ jsx(CheckIcon, { className: markClass })
			}) : null
		]
	});
}
/** The grouped options, matches highlighted. */
function ComboOptions({ rows, selected, query, mark, renderItem, virtual, optionCount }) {
	const msg = useCollectionsMessages();
	if (virtual) {
		const total = optionCount ?? rows.reduce((n, row) => row.kind === "item" ? n + 1 : n, 0);
		return /* @__PURE__ */ jsx(VirtualRows, {
			rows,
			config: virtual.config,
			highlight: virtual.highlight,
			renderRow: (row) => row.kind === "header" ? /* @__PURE__ */ jsx(VirtualHeading, {
				label: row.section.label,
				first: row.first,
				config: virtual.config
			}, row.key) : /* @__PURE__ */ jsx(Option, {
				row,
				selected: selected.has(row.item.id),
				query,
				mark,
				renderItem,
				virtual,
				optionCount: total
			}, row.key)
		});
	}
	const blocks = groupRows(rows).map((block) => {
		const options = block.rows.map((row) => /* @__PURE__ */ jsx(Option, {
			row,
			selected: selected.has(row.item.id),
			query,
			mark,
			renderItem
		}, row.key));
		if (block.section === null) return options;
		const label = block.section.label;
		return /* @__PURE__ */ jsxs(Combobox.Group, {
			"aria-label": label ? void 0 : msg.group,
			children: [
				block.first ? null : /* @__PURE__ */ jsx(Combobox.Separator, {
					"data-separator": "",
					className: "-mx-1 my-1 h-px bg-border"
				}),
				label ? /* @__PURE__ */ jsx(Combobox.GroupLabel, {
					className: groupLabelClass,
					children: label
				}) : null,
				options
			]
		}, block.key);
	});
	return /* @__PURE__ */ jsx(Fragment$1, { children: blocks });
}
/** The "Create …" option: after the matches, `data-create`. */
function ComboCreateRow({ afterOptions, className, children }) {
	return /* @__PURE__ */ jsxs(Combobox.Item, {
		value: CREATE_VALUE,
		"data-create": "",
		className: cn(rowClass, afterOptions && "mt-1", OPTION_CLASS, className),
		children: [/* @__PURE__ */ jsx(PlusIcon, { className: "text-muted-foreground" }), /* @__PURE__ */ jsx(TruncatedText, {
			measure: "rest",
			children
		})]
	});
}
/** The action option: last in the list, busy while its `run` is pending. */
function ComboActionRow({ afterOptions, busy, className, children }) {
	return /* @__PURE__ */ jsxs(Combobox.Item, {
		value: ACTION_VALUE,
		"data-action": "",
		disabled: busy,
		className: cn(rowClass, afterOptions && "mt-1", busy && "opacity-60", OPTION_CLASS, className),
		children: [busy ? /* @__PURE__ */ jsx(SpinnerIcon, { className: "text-muted-foreground" }) : /* @__PURE__ */ jsx(PlusIcon, { className: "text-muted-foreground" }), /* @__PURE__ */ jsx(TruncatedText, {
			measure: "rest",
			children
		})]
	});
}
/**
* Holds the loading, error and "no matches" rows. While the list has no items it is the primitives' `Combobox.Empty`: it tells the root that the popup shows something
* for an empty list, so Escape closes the popup and stops there (without it the root lets Escape reach a layer behind, on the assumption that the popup is hidden when
* nothing matches). The rows are plain rows of the kit's list, not a live region (a status inside a listbox is not allowed), hence the role.
*/
function ComboStatusBox({ listEmpty, className, children }) {
	if (!listEmpty) return Children.toArray(children).length === 0 ? null : /* @__PURE__ */ jsx("div", {
		className,
		children
	});
	return /* @__PURE__ */ jsx(Combobox.Empty, {
		role: "presentation",
		"aria-live": void 0,
		"aria-atomic": void 0,
		className,
		children
	});
}
//#endregion
export { ACTION_VALUE, CREATE_VALUE, ComboActionRow, ComboCreateRow, ComboOptions, ComboPopup, ComboStatusBox, comboEntries, useStableIds };
