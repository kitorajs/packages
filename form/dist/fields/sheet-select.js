"use client";
import { FieldSheet } from "./overlay.js";
import { listboxKeyCommand } from "@kitora/primitives/core";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Combobox, useListboxHighlight } from "@kitora/primitives/react";
import { TruncatedText } from "@kitora/ui/truncate";
import { Check, ChevronDown } from "lucide-react";
//#region src/fields/sheet-select.tsx
/** Trigger + sheet listbox; the caller owns the field binding. */
function SheetSelect({ id, labelledBy, value, options, onChange, title, placeholder, disabled, invalid, describedBy, ariaLabel, className, defaultOpen = false, onOpenChange }) {
	const [open, setOpenState] = useState(defaultOpen);
	const setOpen = (next) => {
		setOpenState(next);
		onOpenChange?.(next);
	};
	const list = useRef(null);
	const selected = options.find((o) => o.value === value);
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("button", {
		type: "button",
		id,
		"aria-labelledby": labelledBy,
		"aria-label": ariaLabel,
		"aria-haspopup": "listbox",
		"aria-expanded": open,
		"data-invalid": invalid ? "" : void 0,
		"aria-describedby": describedBy,
		disabled,
		"data-slot": "sheet-select-trigger",
		className: cn("inline-flex h-7 w-full items-center justify-between gap-2 rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input bg-transparent px-2 text-start text-[13px] dark:bg-input/30", "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none data-invalid:border-destructive disabled:opacity-50", !selected && "text-muted-foreground", className),
		onClick: () => setOpen(true),
		children: [/* @__PURE__ */ jsx(TruncatedText, { children: selected ? selected.label : placeholder }), /* @__PURE__ */ jsx(ChevronDown, { className: "size-3.5 shrink-0 opacity-60" })]
	}), /* @__PURE__ */ jsx(FieldSheet, {
		open,
		onOpenChange: setOpen,
		title,
		initialFocus: list,
		children: /* @__PURE__ */ jsx(SheetListbox, {
			listRef: list,
			open,
			labelledBy,
			ariaLabel: ariaLabel ?? (typeof title === "string" ? title : void 0),
			options,
			value,
			onChoose: (option) => {
				onChange(option.value);
				setOpen(false);
			}
		})
	})] });
}
/**
* The sheet's listbox: focus stays on the list (`aria-activedescendant`), and the highlight, the item registry and the scrolling are the primitives'
* `useListboxHighlight` (virtual focus), the keys `listboxKeyCommand`'s. It opens on the chosen row (the first when nothing is chosen); a move wraps at the ends.
*/
function SheetListbox({ listRef, open, labelledBy, ariaLabel, options, value, onChoose }) {
	const list = useListboxHighlight({
		focus: "virtual",
		active: open,
		getScroller: () => listRef.current
	});
	const { register } = list.registry;
	const started = useRef(false);
	const rows = list.registry.entries.length;
	useEffect(() => {
		if (!open) started.current = false;
	}, [open]);
	useLayoutEffect(() => {
		if (!open || started.current || rows === 0 || rows !== options.length) return;
		started.current = true;
		list.highlightIndex(Math.max(0, options.findIndex((o) => o.value === value)), { scroll: true });
	}, [
		open,
		rows,
		options,
		value,
		list
	]);
	const choose = (index) => {
		const option = index === null ? void 0 : options[index];
		if (option) onChoose(option);
	};
	function onKey(e) {
		const command = listboxKeyCommand(e);
		if (!command) return;
		e.preventDefault();
		if (command.kind === "move") list.move(command.move, { loop: true });
		else choose(list.activeIndexRef.current);
	}
	return /* @__PURE__ */ jsx("ul", {
		ref: listRef,
		role: "listbox",
		"aria-labelledby": labelledBy,
		"aria-label": labelledBy ? void 0 : ariaLabel,
		tabIndex: 0,
		"aria-activedescendant": list.highlighted?.id || void 0,
		className: "outline-none",
		onKeyDown: onKey,
		onClick: (e) => {
			const option = e.target instanceof Element ? e.target.closest("[role=option]") : null;
			if (option) choose(list.indexOf(option));
		},
		children: options.map((o, i) => /* @__PURE__ */ jsxs(SheetOption, {
			register,
			highlighted: i === list.activeIndex,
			selected: o.value === value,
			value: o.value,
			children: [/* @__PURE__ */ jsx("span", { children: o.label }), o.value === value ? /* @__PURE__ */ jsx(Check, {
				className: "size-4 text-[color:var(--row-mark,var(--primary))]",
				"aria-hidden": true
			}) : null]
		}, o.value))
	});
}
/** One row of the sheet's list: it registers its element with the list's registry (which orders the rows and says where a key lands). */
function SheetOption({ register, highlighted, selected, value, children }) {
	const id = useId();
	const [element, setElement] = useState(null);
	useLayoutEffect(() => element ? register(element, {}) : void 0, [element, register]);
	return /* @__PURE__ */ jsx("li", {
		ref: setElement,
		id,
		role: "option",
		"aria-selected": selected,
		"data-value": value,
		"data-highlighted": highlighted ? "" : void 0,
		className: "flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-2.5 data-[highlighted]:bg-[color:var(--dk-menu-hl-bg,var(--accent))] data-[highlighted]:text-[color:var(--dk-menu-hl-plain-fg,currentcolor)] data-[highlighted]:[--row-muted:var(--dk-menu-hl-muted,var(--muted-foreground))] data-[highlighted]:[--row-mark:var(--dk-menu-hl-mark,var(--primary))] data-[highlighted]:[--row-ink:var(--dk-menu-hl-ink)] data-[highlighted]:[--row-tint:var(--dk-menu-hl-tint)]",
		children
	});
}
/**
* The phone surface of a typed combobox (H23 follow-up): a trigger that opens a
* bottom sheet with a search input (focused, so the keyboard comes up) above a
* filtered listbox. It is the primitives' `Combobox` in its `inline` form: ↑/↓
* from the input move the highlight, typing filters and highlights the first
* match, Enter picks it. Used by `ComboboxField` and `TimezoneField` below `md`;
* the caller owns the binding, like {@link SheetSelect}.
*/
function SheetSearchSelect({ id, labelledBy, value, options, onChange, title, placeholder, searchPlaceholder, emptyText, limit, disabled, invalid, describedBy }) {
	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState("");
	const search = useRef(null);
	const selected = options.find((o) => o.value === value);
	const q = query.trim().toLowerCase();
	const shown = (q ? options.filter((o) => o.text.toLowerCase().includes(q)) : options).slice(0, limit ?? options.length);
	const blocks = shown.reduce((acc, o) => {
		const last = acc[acc.length - 1];
		if (last && last.heading === o.group) last.options.push(o);
		else acc.push({
			heading: o.group,
			options: [o]
		});
		return acc;
	}, []);
	const textOf = (v) => options.find((o) => o.value === v)?.text ?? v;
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("button", {
		type: "button",
		id,
		"aria-labelledby": labelledBy,
		"aria-haspopup": "listbox",
		"aria-expanded": open,
		"data-invalid": invalid ? "" : void 0,
		"aria-describedby": describedBy,
		disabled,
		"data-slot": "sheet-select-trigger",
		className: cn("inline-flex h-7 w-full min-w-0 items-center justify-between gap-2 rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input bg-transparent px-2 text-start text-[13px] dark:bg-input/30", "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none data-invalid:border-destructive disabled:opacity-50", !selected && "text-muted-foreground"),
		onClick: () => setOpen(true),
		children: [/* @__PURE__ */ jsx(TruncatedText, { children: selected ? selected.label : placeholder }), /* @__PURE__ */ jsx(ChevronDown, { className: "size-3.5 shrink-0 opacity-60" })]
	}), /* @__PURE__ */ jsx(FieldSheet, {
		open,
		onOpenChange: setOpen,
		title,
		initialFocus: search,
		children: /* @__PURE__ */ jsxs(Combobox.Root, {
			inline: true,
			items: shown.map((o) => o.value),
			filter: null,
			itemToStringLabel: textOf,
			value: value ?? null,
			onValueChange: (next) => {
				if (typeof next !== "string") return;
				onChange(next);
				setOpen(false);
				setQuery("");
			},
			inputValue: query,
			onInputValueChange: (next) => setQuery(next),
			autoHighlight: true,
			children: [
				/* @__PURE__ */ jsx(Combobox.Input, {
					ref: search,
					"aria-labelledby": labelledBy,
					placeholder: searchPlaceholder,
					className: "mb-2 h-9 w-full rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input bg-transparent px-2 text-[15px] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
				}),
				/* @__PURE__ */ jsx(Combobox.Empty, {
					className: "px-2 py-2 text-[15px] text-muted-foreground empty:p-0",
					children: emptyText
				}),
				/* @__PURE__ */ jsx(Combobox.List, {
					"aria-labelledby": labelledBy,
					children: blocks.map((block, b) => {
						const rows = block.options.map((o) => /* @__PURE__ */ jsxs(Combobox.Item, {
							value: o.value,
							"data-value": o.value,
							className: "flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-2.5 text-[15px] data-[highlighted]:bg-[color:var(--dk-menu-hl-bg,var(--accent))] data-[highlighted]:text-[color:var(--dk-menu-hl-plain-fg,currentcolor)] data-[highlighted]:[--row-muted:var(--dk-menu-hl-muted,var(--muted-foreground))] data-[highlighted]:[--row-mark:var(--dk-menu-hl-mark,var(--primary))] data-[highlighted]:[--row-ink:var(--dk-menu-hl-ink)] data-[highlighted]:[--row-tint:var(--dk-menu-hl-tint)] data-[selected]:not-data-[highlighted]:bg-accent",
							children: [/* @__PURE__ */ jsx("span", { children: o.label }), /* @__PURE__ */ jsx(Combobox.ItemIndicator, { children: /* @__PURE__ */ jsx(Check, {
								className: "size-4 text-[color:var(--row-mark,var(--primary))]",
								"aria-hidden": true
							}) })]
						}, o.value));
						return block.heading === void 0 ? rows : /* @__PURE__ */ jsxs(Combobox.Group, { children: [/* @__PURE__ */ jsx(Combobox.GroupLabel, {
							className: "px-2 pt-2 pb-0.5 text-[11px] font-medium text-muted-foreground tabular-nums",
							children: block.heading
						}), rows] }, `${b}:${block.heading}`);
					})
				})
			]
		})
	})] });
}
//#endregion
export { SheetSearchSelect, SheetSelect };
