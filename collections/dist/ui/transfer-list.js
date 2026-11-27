"use client";
import { defaultMatch, filterNodes } from "../core/filter.js";
import { useControllable } from "../react/controllable.js";
import { cn } from "./styles.js";
import { Listbox } from "./listbox.js";
import { TRANSFER_LIST_MESSAGES } from "./transfer-list-messages.js";
import { useId, useMemo, useRef, useState } from "react";
import { HiddenInputs, RequiredProxy, useFieldControl } from "@kitora/primitives/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { interpolate } from "@kitora/i18n/core";
import { useMessages } from "@kitora/i18n/react";
import { Checkbox } from "@kitora/ui/checkbox";
import { Button } from "@kitora/ui/button";
import { Input } from "@kitora/ui/input";
//#region src/ui/transfer-list.tsx
/** The two sides: `source` (available, inline-start) and `target` (chosen, inline-end). */
const TRANSFER_SIDES = ["source", "target"];
/** A side switches to the virtual window past this many items (when `virtual` is `"auto"`). */
const TRANSFER_VIRTUAL_THRESHOLD = 100;
function Panel({ side, title, items, selected, onSelect, query, onQuery, props, messages, shown }) {
	const { searchable = false, height = 280, virtual = "auto", disabled = false, renderItem, classNames = {} } = props;
	const titleId = useId();
	const enabled = shown.filter((item) => !item.disabled);
	const selectedShown = enabled.filter((item) => selected.includes(item.id)).length;
	const all = enabled.length > 0 && selectedShown === enabled.length;
	const some = selectedShown > 0 && !all;
	const useVirtual = virtual === "auto" ? items.length > 100 : virtual;
	const toggleAll = () => {
		const ids = new Set(enabled.map((item) => item.id));
		onSelect(all ? selected.filter((id) => !ids.has(id)) : [.../* @__PURE__ */ new Set([...selected, ...ids])]);
	};
	return /* @__PURE__ */ jsxs("div", {
		"data-transfer-panel": side,
		className: cn("flex min-w-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-background", classNames.panel),
		children: [
			/* @__PURE__ */ jsxs("div", {
				"data-transfer-header": "",
				className: cn("flex h-9 items-center gap-2 border-b border-border px-2.5", classNames.header),
				children: [
					/* @__PURE__ */ jsx(Checkbox, {
						checked: all,
						indeterminate: some,
						disabled: disabled || enabled.length === 0,
						onCheckedChange: toggleAll,
						"aria-label": interpolate(messages.selectAll, { title }),
						"data-transfer-select-all": ""
					}),
					/* @__PURE__ */ jsx("span", {
						id: titleId,
						className: "min-w-0 flex-1 truncate text-[13px] font-medium",
						children: title
					}),
					/* @__PURE__ */ jsx("span", {
						"data-transfer-count": "",
						className: "shrink-0 text-[12px] text-muted-foreground tabular-nums",
						children: interpolate(messages.count, {
							selected: String(selectedShown),
							total: String(items.length)
						})
					})
				]
			}),
			searchable ? /* @__PURE__ */ jsx("div", {
				className: cn("border-b border-border p-1.5", classNames.search),
				children: /* @__PURE__ */ jsx(Input, {
					type: "search",
					value: query,
					onChange: (event) => onQuery(event.currentTarget.value),
					placeholder: messages.searchPlaceholder,
					"aria-label": interpolate(messages.search, { title }),
					disabled,
					className: "h-7 text-[13px]",
					"data-transfer-search": ""
				})
			}) : null,
			/* @__PURE__ */ jsx(Listbox, {
				items: disabled ? shown.map((item) => ({
					...item,
					disabled: true
				})) : shown,
				selectionMode: "multiple",
				value: selected,
				onChange: onSelect,
				virtual: useVirtual,
				"aria-labelledby": titleId,
				height,
				renderItem,
				emptyText: query.trim() !== "" && items.length > 0 ? messages.noMatches : messages.empty,
				className: cn("rounded-none border-0", classNames.list),
				style: { height }
			})
		]
	});
}
/** One move button: icon only, named by what it does, drawn as an arrow toward the side it moves to (mirrored in right-to-left text). */
function MoveButton({ label, icon, disabled, onClick, move }) {
	return /* @__PURE__ */ jsx(Button, {
		type: "button",
		size: "icon-sm",
		variant: "outline",
		"aria-label": label,
		title: label,
		disabled,
		onClick,
		"data-transfer-move": move,
		className: "[&_svg]:rtl:-scale-x-100",
		children: icon
	});
}
/** See the file header. */
function TransferList(props) {
	const { items, value, defaultValue = [], onChange, match = defaultMatch, disabled: disabledProp = false, name, form, required, id, messages: localMessages, className, classNames = {} } = props;
	const messages = useMessages(TRANSFER_LIST_MESSAGES, localMessages);
	const [chosen, setChosen] = useControllable(value, defaultValue, (ids) => onChange?.([...ids]));
	const rootRef = useRef(null);
	const binding = useFieldControl({
		id,
		value: chosen,
		name,
		disabled: disabledProp,
		focusTarget: () => rootRef.current?.querySelector("[tabindex=\"0\"]")
	});
	const disabled = binding.disabled;
	const [selected, setSelected] = useState({
		source: [],
		target: []
	});
	const [queries, setQueries] = useState({
		source: "",
		target: ""
	});
	const byId = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);
	const chosenSet = useMemo(() => new Set(chosen), [chosen]);
	const sourceItems = useMemo(() => items.filter((item) => !chosenSet.has(item.id)), [items, chosenSet]);
	const targetItems = useMemo(() => chosen.map((id) => byId.get(id)).filter((item) => item !== void 0), [chosen, byId]);
	const shown = {
		source: useMemo(() => filterNodes(sourceItems, queries.source, match).nodes, [
			sourceItems,
			queries.source,
			match
		]),
		target: useMemo(() => filterNodes(targetItems, queries.target, match).nodes, [
			targetItems,
			queries.target,
			match
		])
	};
	/** Moves `ids` (enabled ones only) from `from` to the other side and drops them from `from`'s selection. */
	const move = (from, ids) => {
		const movable = ids.filter((id) => byId.get(id)?.disabled !== true);
		if (movable.length === 0) return;
		const moving = new Set(movable);
		setChosen(from === "source" ? [...chosen, ...movable.filter((id) => !chosenSet.has(id))] : chosen.filter((id) => !moving.has(id)));
		setSelected((prev) => ({
			...prev,
			[from]: prev[from].filter((id) => !moving.has(id))
		}));
	};
	const selectedShown = (side) => shown[side].filter((item) => !item.disabled && selected[side].includes(item.id)).map((item) => item.id);
	const allShown = (side) => shown[side].filter((item) => !item.disabled).map((item) => item.id);
	const panel = (side, title) => /* @__PURE__ */ jsx(Panel, {
		side,
		title,
		items: side === "source" ? sourceItems : targetItems,
		shown: shown[side],
		selected: selected[side],
		onSelect: (ids) => setSelected((prev) => ({
			...prev,
			[side]: ids
		})),
		query: queries[side],
		onQuery: (query) => setQueries((prev) => ({
			...prev,
			[side]: query
		})),
		props,
		messages
	});
	return /* @__PURE__ */ jsxs("div", {
		ref: rootRef,
		"data-transfer-list": "",
		...binding.inField ? {
			id: binding.id,
			role: "group",
			"aria-labelledby": binding.labelId,
			"aria-describedby": binding.describedBy
		} : id !== void 0 ? { id } : {},
		"aria-disabled": disabled || void 0,
		className: cn("relative flex w-full items-stretch gap-2 text-[13px]", classNames.root, className),
		children: [
			/* @__PURE__ */ jsx(HiddenInputs, {
				name: binding.name,
				value: chosen,
				form,
				disabled
			}),
			/* @__PURE__ */ jsx(RequiredProxy, {
				required,
				filled: chosen.length > 0,
				focusTarget: () => rootRef.current?.querySelector("[tabindex=\"0\"]"),
				form,
				disabled
			}),
			panel("source", messages.source),
			/* @__PURE__ */ jsxs("div", {
				role: "group",
				"aria-label": messages.actions,
				"data-transfer-actions": "",
				className: cn("flex shrink-0 flex-col justify-center gap-1.5", classNames.actions),
				children: [
					/* @__PURE__ */ jsx(MoveButton, {
						move: "selected-to-target",
						label: interpolate(messages.moveSelected, { title: messages.target }),
						icon: /* @__PURE__ */ jsx(ChevronRight, {}),
						disabled: disabled || selectedShown("source").length === 0,
						onClick: () => move("source", selectedShown("source"))
					}),
					/* @__PURE__ */ jsx(MoveButton, {
						move: "all-to-target",
						label: interpolate(messages.moveAll, { title: messages.target }),
						icon: /* @__PURE__ */ jsx(ChevronsRight, {}),
						disabled: disabled || allShown("source").length === 0,
						onClick: () => move("source", allShown("source"))
					}),
					/* @__PURE__ */ jsx(MoveButton, {
						move: "selected-to-source",
						label: interpolate(messages.moveSelected, { title: messages.source }),
						icon: /* @__PURE__ */ jsx(ChevronLeft, {}),
						disabled: disabled || selectedShown("target").length === 0,
						onClick: () => move("target", selectedShown("target"))
					}),
					/* @__PURE__ */ jsx(MoveButton, {
						move: "all-to-source",
						label: interpolate(messages.moveAll, { title: messages.source }),
						icon: /* @__PURE__ */ jsx(ChevronsLeft, {}),
						disabled: disabled || allShown("target").length === 0,
						onClick: () => move("target", allShown("target"))
					})
				]
			}),
			panel("target", messages.target)
		]
	});
}
//#endregion
export { TRANSFER_SIDES, TRANSFER_VIRTUAL_THRESHOLD, TransferList };
