"use client";
import { findItem } from "../core/model.js";
import { useControllable } from "../react/controllable.js";
import { chipClass, cn, fieldClass, mutedClass } from "./styles.js";
import { useCollectionsMessages } from "./messages.js";
import { ChevronDownIcon, SpinnerIcon, StatusRow, XIcon } from "./parts.js";
import { useVirtualHighlight, virtualConfig } from "./virtual-options.js";
import { ComboCreateRow, ComboOptions, ComboPopup, ComboStatusBox, comboEntries, useStableIds } from "./combo-parts.js";
import { useComboSource } from "./combo-list.js";
import { useId, useMemo, useState } from "react";
import { Combobox } from "@kitora/primitives/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { formatMessage, interpolate } from "@kitora/i18n/core";
import { useLocale } from "@kitora/i18n/react";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/multi-select.tsx
const DEFAULT_POPUP_HEIGHT = 300;
/** See the file header. */
function MultiSelect({ items, loadItems, match, value, defaultValue = [], onChange, onCreate, createLabel: createLabelProp, max, placeholder: placeholderProp, id, disabled = false, invalid = false, emptyText: emptyTextProp, renderItem, maxChips, className, open: openProp, defaultOpen = false, onOpenChange, classNames = {}, popupHeight = DEFAULT_POPUP_HEIGHT, virtualized, ...aria }) {
	const msg = useCollectionsMessages();
	const locale = useLocale();
	const createLabel = createLabelProp ?? ((q) => interpolate(msg.createItem, { query: q }));
	const placeholder = placeholderProp ?? msg.addPlaceholder;
	const emptyText = emptyTextProp ?? msg.noMatches;
	const listId = useId();
	const [known, setKnown] = useState(/* @__PURE__ */ new Map());
	const [selected, setValue] = useControllable(value, defaultValue);
	const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
	const config = useMemo(() => virtualConfig(virtualized), [virtualized]);
	const virtualHighlight = useVirtualHighlight(config !== null, open);
	const [query, setQuery] = useState("");
	const [chips, setChips] = useState(null);
	const [input, setInput] = useState(null);
	const source = useComboSource({
		items,
		loadItems,
		match,
		query,
		open,
		creatable: onCreate !== void 0
	});
	const itemOf = (id) => known.get(id) ?? findItem(items ?? [], id);
	const full = max !== void 0 && selected.length >= max;
	const commit = (ids, add) => {
		const next = new Map(known);
		if (add) next.set(add.id, add);
		setKnown(next);
		setValue(ids);
		onChange?.([...ids], ids.flatMap((i) => {
			const item = next.get(i) ?? findItem(items ?? [], i);
			return item ? [item] : [];
		}));
	};
	const toggle = (item) => {
		if (selected.includes(item.id)) commit(selected.filter((s) => s !== item.id));
		else if (!full) commit([...selected, item.id], item);
		setQuery("");
	};
	const create = async () => {
		if (!onCreate || full) return;
		const made = await onCreate(query.trim());
		commit([...selected, made.id], made);
		setQuery("");
	};
	/** The primitives changed the list of chosen ids: an option or the "Create …" row was pressed (a toggle), or a chip was removed. */
	const changed = (next, reason) => {
		if (reason !== "item-press") {
			if (next.length < selected.length) commit(next.filter((nid) => selected.includes(nid)));
			return;
		}
		const added = next.find((nid) => !selected.includes(nid));
		if (added === "\0collections:create") {
			create();
			return;
		}
		const target = added ?? selected.find((sid) => !next.includes(sid));
		if (target === void 0) return;
		const row = source.options.find((candidate) => candidate.item.id === target);
		if (row && !row.item.disabled) toggle(row.item);
		else if (!row && added === void 0) commit(selected.filter((sid) => sid !== target));
	};
	const shown = maxChips === void 0 ? selected : selected.slice(0, maxChips);
	const hidden = selected.length - shown.length;
	const stableSelected = useStableIds(selected);
	const entries = useMemo(() => comboEntries(source.options, source.canCreate, false), [source.options, source.canCreate]);
	const label = aria["aria-label"];
	return /* @__PURE__ */ jsxs(Combobox.Root, {
		multiple: true,
		items: entries.ids,
		itemToStringLabel: entries.label,
		filter: null,
		id,
		disabled,
		value: stableSelected,
		onValueChange: (next, details) => {
			details.cancel();
			changed(next, details.reason);
		},
		inputValue: query,
		onInputValueChange: (next, details) => {
			if (details.reason !== "input-change") return;
			setQuery(next);
			setOpen(true);
		},
		open,
		onOpenChange: (next, details) => {
			if (next) setOpen(true);
			else if (details.reason === "item-press") details.cancel();
			else {
				setOpen(false);
				setQuery("");
			}
		},
		autoHighlight: true,
		virtualized: config !== null,
		onItemHighlighted: (_item, details) => virtualHighlight.onHighlight(details),
		children: [/* @__PURE__ */ jsxs(Combobox.Chips, {
			ref: setChips,
			"aria-disabled": disabled || void 0,
			"data-invalid": invalid ? "" : void 0,
			"data-state": open ? "open" : "closed",
			className: cn(fieldClass, "flex-wrap py-[3px] pe-1", classNames.field, className),
			children: [
				shown.map((sid) => {
					const chipLabel = itemOf(sid)?.label ?? sid;
					return /* @__PURE__ */ jsxs(Combobox.Chip, {
						className: chipClass,
						children: [/* @__PURE__ */ jsx(TruncatedText, {
							measure: "rest",
							children: chipLabel
						}), disabled ? null : /* @__PURE__ */ jsx(Combobox.ChipRemove, {
							"aria-label": interpolate(msg.removeItem, { label: chipLabel }),
							className: "grid size-4 place-items-center rounded-sm text-muted-foreground hover:bg-foreground/10 hover:text-foreground",
							children: /* @__PURE__ */ jsx(XIcon, { className: "size-3" })
						})]
					}, sid);
				}),
				hidden > 0 ? /* @__PURE__ */ jsxs("span", {
					className: cn("text-[12px] tabular-nums", mutedClass),
					children: ["+", hidden]
				}) : null,
				/* @__PURE__ */ jsx(Combobox.Input, {
					ref: setInput,
					"aria-label": aria["aria-label"],
					"aria-labelledby": aria["aria-labelledby"],
					"aria-invalid": invalid || void 0,
					"aria-describedby": selected.length > 0 ? `${listId}-count` : void 0,
					spellCheck: false,
					placeholder: selected.length === 0 ? placeholder : full ? "" : msg.addPlaceholder,
					onKeyDown: (event) => {
						if (event.key === "Tab") {
							setOpen(false);
							setQuery("");
						}
					},
					onClick: () => setOpen(true),
					onBlur: () => {
						setOpen(false);
						setQuery("");
					},
					className: "h-5 min-w-16 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
				}),
				/* @__PURE__ */ jsx("span", {
					id: `${listId}-count`,
					className: "sr-only",
					children: formatMessage(msg.selectedCount, { n: selected.length }, locale)
				}),
				source.status === "loading" && open ? /* @__PURE__ */ jsx(SpinnerIcon, { className: "text-muted-foreground" }) : null,
				/* @__PURE__ */ jsx(ChevronDownIcon, { className: cn("ms-auto text-muted-foreground transition-transform", open && "rotate-180") })
			]
		}), /* @__PURE__ */ jsxs(ComboPopup, {
			popupHeight,
			popupClassName: classNames.popup,
			labelledBy: aria["aria-labelledby"],
			label: label ?? input?.labels?.[0]?.textContent?.trim() ?? void 0,
			busy: source.status === "loading",
			anchor: chips,
			children: [
				/* @__PURE__ */ jsxs(ComboStatusBox, {
					listEmpty: source.options.length === 0 && !source.canCreate,
					children: [
						source.status === "loading" && source.options.length === 0 ? /* @__PURE__ */ jsxs(StatusRow, { children: [
							/* @__PURE__ */ jsx(SpinnerIcon, {}),
							" ",
							msg.searching
						] }) : null,
						source.status === "error" ? /* @__PURE__ */ jsxs(StatusRow, {
							tone: "error",
							children: [source.error ?? msg.couldNotLoad, /* @__PURE__ */ jsx("button", {
								type: "button",
								className: "ms-auto rounded px-1.5 text-[12px] font-medium text-foreground underline-offset-2 hover:underline",
								onClick: source.retry,
								children: msg.retry
							})]
						}) : null,
						source.status === "ready" && source.options.length === 0 && !source.canCreate ? /* @__PURE__ */ jsx(StatusRow, { children: emptyText }) : null
					]
				}),
				/* @__PURE__ */ jsx(ComboOptions, {
					rows: source.rows,
					selected: new Set(selected),
					query,
					mark: "checkbox",
					renderItem,
					virtual: config ? {
						config,
						highlight: virtualHighlight.highlight
					} : void 0,
					optionCount: source.options.length
				}),
				source.canCreate ? /* @__PURE__ */ jsx(ComboCreateRow, {
					afterOptions: source.options.length > 0,
					children: createLabel(query.trim())
				}) : null
			]
		})]
	});
}
//#endregion
export { MultiSelect };
