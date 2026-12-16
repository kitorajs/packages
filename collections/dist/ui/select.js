"use client";
import { findItem, flatten, groupRows, itemRows } from "../core/model.js";
import { useControllable } from "../react/controllable.js";
import { overlayZIndex } from "../react/popup.js";
import { cn, groupLabelClass, mutedClass } from "./styles.js";
import { useCollectionsMessages } from "./messages.js";
import { ChevronDownIcon, ItemContent, StatusRow, XIcon } from "./parts.js";
import { VirtualHeading, VirtualRows, rowSize, useVirtualHighlight, virtualConfig } from "./virtual-options.js";
import { createContext, useContext, useMemo, useRef } from "react";
import { Select } from "@kitora/primitives/react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { interpolate } from "@kitora/i18n/core";
import { TruncatedText } from "@kitora/ui/truncate";
import { Select as Select$1, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "@kitora/ui/select";
//#region src/ui/select.tsx
const SelectContext = /* @__PURE__ */ createContext(null);
function useSelectContext(part) {
	const ctx = useContext(SelectContext);
	if (!ctx) throw new Error(`<Select.${part}> must be rendered inside <Select.Root>.`);
	return ctx;
}
/** Default popup scroll height. */
const DEFAULT_POPUP_HEIGHT = 300;
/** A popup's gap from its field, in px. */
const POPUP_GAP = 4;
/** Owns the value and the open state, hands them to the primitives' `Select.Root`; renders no element of its own. */
function SelectRoot({ items, value, defaultValue = null, onChange, placeholder: placeholderProp, id, name, disabled = false, invalid = false, open: openProp, defaultOpen = false, onOpenChange, classNames = {}, popupHeight = DEFAULT_POPUP_HEIGHT, alignItemWithTrigger = false, virtualized, children, onFocus, onBlur, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy }) {
	const msg = useCollectionsMessages();
	const placeholder = placeholderProp ?? msg.selectPlaceholder;
	const [selected, setSelected] = useControllable(value, defaultValue, (next) => onChange?.(next, next === null ? null : findItem(items, next)));
	const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
	const rows = useMemo(() => flatten(items), [items]);
	const options = useMemo(() => itemRows(rows), [rows]);
	const entries = useMemo(() => options.map((row) => ({
		value: row.item.id,
		label: row.item.label,
		disabled: row.item.disabled === true
	})), [options]);
	const current = selected === null ? null : findItem(items, selected);
	const triggerRef = useRef(null);
	const engaged = useRef(false);
	const config = useMemo(() => virtualConfig(virtualized), [virtualized]);
	const virtualHighlight = useVirtualHighlight(config !== null, open);
	const ctx = {
		open,
		invalid,
		ariaLabel,
		ariaLabelledBy,
		ariaDescribedBy,
		onFocus,
		onBlur,
		placeholder,
		popupHeight,
		alignItemWithTrigger,
		classNames,
		selected,
		virtual: config ? {
			config,
			highlight: virtualHighlight.highlight
		} : void 0,
		optionCount: options.length,
		empty: options.length === 0,
		currentLabel: current?.label ?? null,
		currentIcon: current?.icon ?? null,
		clear: () => setSelected(null),
		triggerRef,
		engaged
	};
	return /* @__PURE__ */ jsx(Select$1, {
		items: entries,
		id,
		name,
		disabled,
		modal: false,
		value: selected,
		onValueChange: (next) => setSelected(next),
		open,
		onOpenChange: setOpen,
		virtualized: config !== null,
		onItemHighlighted: (_value, details) => virtualHighlight.onHighlight(details),
		children: /* @__PURE__ */ jsx(SelectContext.Provider, {
			value: ctx,
			children: typeof children === "function" ? children({
				rows,
				current,
				open
			}) : children
		})
	});
}
/** Whether `node` is in a select's popup (the kit marks its positioner). */
function inPopup(node) {
	return node instanceof Element && node.closest("[data-collections-popup]") !== null;
}
/** The kit's compact field on ui's trigger (its `sm` height, 13px text, 8px padding, the full width; a `<div>` trigger is disabled by `aria-disabled`): the rest is the `select` slot's. */
const TRIGGER_CLASS = "w-full min-w-0 cursor-default gap-1.5 ps-2 pe-2 text-[13px] aria-disabled:pointer-events-none aria-disabled:opacity-50";
/** The focusable `role="combobox"` field: ui's trigger drawn as a `<div>` (not a button), so `Select.Clear` may sit inside it. */
function SelectTrigger$1({ className, children }) {
	const ctx = useSelectContext("Trigger");
	return /* @__PURE__ */ jsx(SelectTrigger, {
		asChild: true,
		size: "sm",
		nativeButton: false,
		"aria-label": ctx.ariaLabel,
		"aria-labelledby": ctx.ariaLabelledBy,
		"aria-describedby": ctx.ariaDescribedBy,
		"aria-invalid": ctx.invalid || void 0,
		"data-invalid": ctx.invalid ? "" : void 0,
		"data-state": ctx.open ? "open" : "closed",
		ref: ctx.triggerRef,
		onFocus: (event) => {
			if (ctx.engaged.current) return;
			ctx.engaged.current = true;
			ctx.onFocus?.(event);
		},
		onBlur: (event) => {
			if (inPopup(event.relatedTarget)) return;
			ctx.engaged.current = false;
			ctx.onBlur?.(event);
		},
		className: cn(TRIGGER_CLASS, ctx.classNames.field, className),
		children: /* @__PURE__ */ jsx("div", { children })
	});
}
/** The selected item (custom `children`, or its icon and label) or the placeholder. */
function SelectValue$1({ className, children }) {
	const ctx = useSelectContext("Value");
	return /* @__PURE__ */ jsx(SelectValue, {
		className: cn("min-w-0 items-center gap-2 overflow-hidden whitespace-nowrap", ctx.classNames.value, className),
		children: () => ctx.currentLabel === null ? /* @__PURE__ */ jsx("span", {
			className: cn(mutedClass, ctx.classNames.placeholder),
			children: ctx.placeholder
		}) : children ?? /* @__PURE__ */ jsxs(Fragment$1, { children: [ctx.currentIcon ? /* @__PURE__ */ jsx("span", {
			className: "grid size-4 place-items-center text-muted-foreground [&_svg]:size-3.5",
			children: ctx.currentIcon
		}) : null, /* @__PURE__ */ jsx(TruncatedText, { children: ctx.currentLabel })] })
	});
}
/** An × that clears the value; renders nothing while empty. */
function SelectClear({ className }) {
	const ctx = useSelectContext("Clear");
	const msg = useCollectionsMessages();
	if (ctx.currentLabel === null) return null;
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		tabIndex: -1,
		"aria-label": interpolate(msg.clearValue, { label: ctx.currentLabel }),
		className: cn("grid size-4 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground", ctx.classNames.clear, className),
		onMouseDown: (event) => event.stopPropagation(),
		onClick: (event) => {
			event.stopPropagation();
			ctx.clear();
		},
		children: /* @__PURE__ */ jsx(XIcon, { className: "size-3" })
	});
}
/** The chevron, turned while open. */
function SelectIcon({ className }) {
	const ctx = useSelectContext("Icon");
	return /* @__PURE__ */ jsx(Select.Icon, {
		render: /* @__PURE__ */ jsx("span", { className: "contents" }),
		children: /* @__PURE__ */ jsx(ChevronDownIcon, { className: cn("text-muted-foreground transition-transform", ctx.open && "rotate-180", ctx.classNames.icon, className) })
	});
}
/** The kit's popup on ui's: 13px text, at least as wide as the field (wider for a long option). */
const POPUP_CLASS = "w-auto min-w-(--anchor-width) text-[13px]";
/** The anchored popup holding the `role="listbox"`: ui's popup (the `menu` slot), with the kit's height, stacking and focus bookkeeping. */
function SelectPopup({ className, children }) {
	const ctx = useSelectContext("Popup");
	const style = { maxHeight: ctx.popupHeight };
	return /* @__PURE__ */ jsx(SelectContent, {
		side: "bottom",
		align: "start",
		sideOffset: POPUP_GAP,
		alignItemWithTrigger: ctx.alignItemWithTrigger,
		positionerProps: {
			"data-collections-popup": "",
			className: ctx.classNames.popup,
			style: { zIndex: overlayZIndex() }
		},
		className: cn(POPUP_CLASS, ctx.classNames.listbox, className),
		style,
		onFocus: () => {
			ctx.engaged.current = true;
		},
		onBlur: (event) => {
			const next = event.relatedTarget;
			if (inPopup(next) || next instanceof Node && ctx.triggerRef.current?.contains(next)) return;
			ctx.engaged.current = false;
			ctx.onBlur?.(event);
		},
		children
	});
}
/**
* An option row: ui's item (the `menu` slot's highlight and check side) at the kit's row height and text size; while highlighted it sets the colours
* the kit's item parts read (`--row-muted`, `--row-mark`, `--row-ink`, `--row-tint`, see `rowClass`).
*/
const OPTION_CLASS = "min-h-7 text-[13px] data-[highlighted]:[--row-muted:var(--dk-menu-hl-muted,var(--muted-foreground))] data-[highlighted]:[--row-mark:var(--dk-menu-hl-mark,var(--primary))] data-[highlighted]:[--row-ink:var(--dk-menu-hl-ink)] data-[highlighted]:[--row-tint:var(--dk-menu-hl-tint)]";
function Option({ row, selected, renderItem, virtual, optionCount }) {
	const disabled = row.item.disabled === true;
	const place = virtual ? {
		index: row.index,
		"aria-setsize": optionCount,
		"aria-posinset": row.index + 1,
		style: rowSize(virtual.config)
	} : null;
	return /* @__PURE__ */ jsx(SelectItem, {
		value: row.item.id,
		label: row.item.label,
		disabled,
		...place,
		className: OPTION_CLASS,
		children: renderItem ? renderItem(row.item, {
			selected,
			disabled,
			query: ""
		}) : /* @__PURE__ */ jsx(ItemContent, {
			item: row.item,
			query: ""
		})
	});
}
/** The grouped options with a trailing check on the selected one. */
function SelectOptions({ rows, renderItem }) {
	const ctx = useSelectContext("Options");
	const msg = useCollectionsMessages();
	const virtual = ctx.virtual;
	if (virtual) return /* @__PURE__ */ jsx(VirtualRows, {
		rows,
		config: virtual.config,
		highlight: virtual.highlight,
		renderRow: (row) => row.kind === "header" ? /* @__PURE__ */ jsx(VirtualHeading, {
			label: row.section.label,
			first: row.first,
			config: virtual.config
		}, row.key) : /* @__PURE__ */ jsx(Option, {
			row,
			selected: ctx.selected === row.item.id,
			renderItem,
			virtual,
			optionCount: ctx.optionCount
		}, row.key)
	});
	const blocks = groupRows(rows).map((block) => {
		const options = block.rows.map((row) => /* @__PURE__ */ jsx(Option, {
			row,
			selected: ctx.selected === row.item.id,
			renderItem
		}, row.key));
		if (block.section === null) return options;
		const label = block.section.label;
		return /* @__PURE__ */ jsxs(SelectGroup, {
			"aria-label": label ? void 0 : msg.group,
			className: "p-0",
			children: [
				block.first ? null : /* @__PURE__ */ jsx(SelectSeparator, { "data-separator": "" }),
				label ? /* @__PURE__ */ jsx(SelectLabel, {
					className: groupLabelClass,
					children: label
				}) : null,
				options
			]
		}, block.key);
	});
	return /* @__PURE__ */ jsx(Fragment$1, { children: blocks });
}
/** Shown only when there are no options. */
function SelectEmpty({ className, children }) {
	const ctx = useSelectContext("Empty");
	const msg = useCollectionsMessages();
	if (!ctx.empty) return null;
	return /* @__PURE__ */ jsx("div", {
		className: cn(ctx.classNames.empty, className),
		children: /* @__PURE__ */ jsx(StatusRow, { children: children ?? msg.noOptions })
	});
}
/** The convenience preset: Root + Trigger (Value, Clear, Icon) + Popup (Empty, Options), nothing else. */
function SelectPreset({ clearable = false, renderItem, renderValue, emptyText, className, ...root }) {
	return /* @__PURE__ */ jsx(SelectRoot, {
		...root,
		children: ({ rows, current }) => /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs(SelectTrigger$1, {
			className,
			children: [
				/* @__PURE__ */ jsx(SelectValue$1, { children: current && renderValue ? renderValue(current) : void 0 }),
				clearable ? /* @__PURE__ */ jsx(SelectClear, {}) : null,
				/* @__PURE__ */ jsx(SelectIcon, {})
			]
		}), /* @__PURE__ */ jsxs(SelectPopup, { children: [/* @__PURE__ */ jsx(SelectEmpty, { children: emptyText }), /* @__PURE__ */ jsx(SelectOptions, {
			rows,
			renderItem
		})] })] })
	});
}
/** `<Select …/>` is the preset; `Select.Root` / `.Trigger` / `.Value` / `.Clear` / `.Icon` / `.Popup` / `.Options` / `.Empty` are its parts. */
const Select$2 = /* @__PURE__ */ Object.assign(SelectPreset, {
	Root: SelectRoot,
	Trigger: SelectTrigger$1,
	Value: SelectValue$1,
	Clear: SelectClear,
	Icon: SelectIcon,
	Popup: SelectPopup,
	Options: SelectOptions,
	Empty: SelectEmpty
});
//#endregion
export { Select$2 as Select, SelectClear, SelectEmpty, SelectIcon, SelectOptions, SelectPopup, SelectRoot, SelectTrigger$1 as SelectTrigger, SelectValue$1 as SelectValue };
