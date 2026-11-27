"use client";
import { findItem } from "../core/model.js";
import { freeTextLabel, freeTextValue } from "../core/free-text.js";
import { useControllable } from "../react/controllable.js";
import { cn, fieldClass } from "./styles.js";
import { ChevronDownIcon, SearchIcon, SpinnerIcon, StatusRow, XIcon } from "./parts.js";
import { useVirtualHighlight, virtualConfig } from "./virtual-options.js";
import { ComboActionRow, ComboCreateRow, ComboOptions, ComboPopup, ComboStatusBox, comboEntries } from "./combo-parts.js";
import { useComboSource } from "./combo-list.js";
import { COMBOBOX_MESSAGES } from "./combobox-messages.js";
import { createContext, useContext, useMemo, useRef, useState } from "react";
import { Combobox } from "@kitora/primitives/react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { interpolate } from "@kitora/i18n/core";
import { useMessages } from "@kitora/i18n/react";
//#region src/ui/combobox.tsx
const ComboboxContext = /* @__PURE__ */ createContext(null);
function useComboboxContext(part) {
	const ctx = useContext(ComboboxContext);
	if (!ctx) throw new Error(`<Combobox.${part}> must be rendered inside <Combobox.Root>.`);
	return ctx;
}
const DEFAULT_POPUP_HEIGHT = 300;
/** Owns the value, the query, the open state and the option source; hands them to the primitives' `Combobox.Root`; renders no element of its own. */
function ComboboxRoot({ items, loadItems, match, value, defaultValue = null, onChange, onCreate, freeText = false, action, messages: localMessages, placeholder, id, name, disabled = false, invalid = false, clearable = true, open: openProp, defaultOpen = false, onOpenChange, classNames = {}, popupHeight = DEFAULT_POPUP_HEIGHT, virtualized, children, onFocus, onBlur, toggleLabel, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy }) {
	const messages = useMessages(COMBOBOX_MESSAGES, localMessages);
	const [picked, setPicked] = useState(null);
	const [selected, setValue] = useControllable(value, defaultValue);
	const setSelected = (item) => {
		setPicked(item);
		setValue(item?.id ?? null);
		onChange?.(item?.id ?? null, item);
	};
	const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
	const [query, setQuery] = useState("");
	const [editing, setEditing] = useState(false);
	const [input, setInput] = useState(null);
	const source = useComboSource({
		items,
		loadItems,
		match,
		query: editing ? query : "",
		open,
		creatable: onCreate !== void 0
	});
	const current = selected === null ? null : picked?.id === selected ? picked : findItem(items ?? [], selected);
	const known = items ?? source.options.map((r) => r.item);
	const currentLabel = freeText ? selected === null ? null : freeTextLabel(known, selected, picked) : current?.label ?? null;
	const navigated = useRef(false);
	const [acting, setActing] = useState(false);
	const nothingToShow = freeText && source.status === "ready" && source.options.length === 0 && !source.canCreate && !action;
	const close = () => {
		setOpen(false);
		setEditing(false);
		setQuery("");
		navigated.current = false;
	};
	const choose = (item) => {
		setSelected(item);
		close();
	};
	const create = async () => {
		if (!onCreate) return;
		const made = await onCreate(query.trim());
		choose(made);
	};
	const runAction = async () => {
		if (!action || acting) return;
		setActing(true);
		try {
			const made = await action.run();
			if (made) choose(made);
			else close();
		} finally {
			setActing(false);
		}
	};
	/** The primitives chose `id`: an option, or the "Create …" or action row. */
	const pick = (id) => {
		if (id === "\0collections:create") create();
		else if (id === "\0collections:action") runAction();
		else {
			const row = source.options.find((candidate) => candidate.item.id === id);
			if (row && !row.item.disabled) choose(row.item);
		}
	};
	const type = (text) => {
		setQuery(text);
		setEditing(true);
		setOpen(true);
		navigated.current = false;
		if (freeText) {
			const next = freeTextValue(known, text);
			setPicked(next.item);
			setValue(next.value);
			onChange?.(next.value, next.item);
		}
	};
	const onKeyDown = (event) => {
		if (event.key === "Enter" && freeText && open && !navigated.current) {
			event.preventBaseUIHandler();
			event.preventDefault();
			close();
			return;
		}
		if (event.key === "Tab") close();
		if (event.key === "Escape" && !open && editing) close();
	};
	const entries = useMemo(() => comboEntries(source.options, source.canCreate, action !== void 0), [
		source.options,
		source.canCreate,
		action
	]);
	const config = useMemo(() => virtualConfig(virtualized), [virtualized]);
	const virtualHighlight = useVirtualHighlight(config !== null, open);
	const ctx = {
		open: open && !nothingToShow,
		editing,
		query: editing ? query : "",
		disabled,
		invalid,
		clearable,
		placeholder: placeholder ?? messages.placeholder,
		ariaLabel,
		ariaLabelledBy,
		ariaDescribedBy,
		onFocus,
		onBlur: (event) => {
			close();
			onBlur?.(event);
		},
		toggleLabel: toggleLabel ?? ((isOpen) => isOpen ? messages.hideOptions : messages.showOptions),
		popupHeight,
		virtual: config ? {
			config,
			highlight: virtualHighlight.highlight
		} : void 0,
		classNames,
		selected,
		currentLabel,
		currentIcon: current?.icon ?? null,
		status: source.status,
		error: source.error,
		optionCount: source.options.length,
		canCreate: source.canCreate,
		hasAction: action !== void 0,
		actionLabel: action?.label ?? null,
		acting,
		messages,
		input,
		setInput,
		onKeyDown,
		setOpen,
		close,
		retry: source.retry
	};
	return /* @__PURE__ */ jsx(Combobox.Root, {
		items: entries.ids,
		itemToStringLabel: entries.label,
		filter: null,
		id,
		name,
		disabled,
		value: selected,
		onValueChange: (_next, details) => {
			details.cancel();
			if (details.reason === "item-press" && typeof _next === "string") pick(_next);
			else if (details.reason === "clear-press") setSelected(null);
			else if (details.reason === "escape-key" && clearable && selected !== null && !open && !editing) setSelected(null);
		},
		inputValue: editing ? query : currentLabel ?? "",
		onInputValueChange: (next, details) => {
			if (details.reason === "input-change") type(next);
		},
		open: open && !nothingToShow,
		onOpenChange: (next, details) => {
			if (next) setOpen(true);
			else if (details.reason === "item-press") details.cancel();
			else close();
		},
		autoHighlight: true,
		virtualized: config !== null,
		onItemHighlighted: (_item, details) => {
			virtualHighlight.onHighlight(details);
			if (details.reason !== "none") navigated.current = true;
		},
		children: /* @__PURE__ */ jsx(ComboboxContext.Provider, {
			value: ctx,
			children: typeof children === "function" ? children({
				rows: source.rows,
				current,
				query: ctx.query,
				open
			}) : children
		})
	});
}
/** The control box around the input (`role="group"`); a press anywhere in it focuses the input, which Tab reaches directly. */
function ComboboxField({ className, children }) {
	const ctx = useComboboxContext("Field");
	return /* @__PURE__ */ jsx(Combobox.InputGroup, {
		"aria-disabled": ctx.disabled || void 0,
		"data-invalid": ctx.invalid ? "" : void 0,
		"data-state": ctx.open ? "open" : "closed",
		className: cn(fieldClass, "pe-1", ctx.classNames.field, className),
		children
	});
}
/** The selected item's icon while not editing, else a search glyph. */
function ComboboxLeadingIcon({ className }) {
	const ctx = useComboboxContext("LeadingIcon");
	return ctx.currentIcon && !ctx.editing ? /* @__PURE__ */ jsx("span", {
		className: cn("grid size-4 place-items-center text-muted-foreground [&_svg]:size-3.5", className),
		children: ctx.currentIcon
	}) : /* @__PURE__ */ jsx(SearchIcon, { className: cn("text-muted-foreground", className) });
}
/** The `role="combobox"` text input; DOM focus stays here while the popup is open. */
function ComboboxInput({ className }) {
	const ctx = useComboboxContext("Input");
	return /* @__PURE__ */ jsx(Combobox.Input, {
		ref: ctx.setInput,
		"aria-label": ctx.ariaLabel,
		"aria-labelledby": ctx.ariaLabelledBy,
		"aria-describedby": ctx.ariaDescribedBy,
		"aria-invalid": ctx.invalid || void 0,
		spellCheck: false,
		placeholder: ctx.currentLabel ?? ctx.placeholder,
		onKeyDown: ctx.onKeyDown,
		onFocus: ctx.onFocus,
		onBlur: ctx.onBlur,
		onClick: () => ctx.setOpen(true),
		className: cn("h-6 min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground", ctx.classNames.input, className)
	});
}
/** A spinner while an async search runs with the popup open. */
function ComboboxSpinner({ className }) {
	const ctx = useComboboxContext("Spinner");
	return ctx.status === "loading" && ctx.open ? /* @__PURE__ */ jsx(SpinnerIcon, { className: cn("text-muted-foreground", className) }) : null;
}
/** An × that clears the value (only when `clearable`, filled and not editing). */
function ComboboxClear({ className }) {
	const ctx = useComboboxContext("Clear");
	if (!ctx.clearable || ctx.currentLabel === null || ctx.editing || ctx.disabled) return null;
	return /* @__PURE__ */ jsx(Combobox.Clear, {
		"aria-label": interpolate(ctx.messages.clear, { label: ctx.currentLabel }),
		className: cn("grid size-5 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground", className),
		children: /* @__PURE__ */ jsx(XIcon, { className: "size-3" })
	});
}
/** The chevron button that opens or closes the popup without taking focus from the input. */
function ComboboxToggle({ className }) {
	const ctx = useComboboxContext("Toggle");
	return /* @__PURE__ */ jsx(Combobox.Trigger, {
		"aria-label": ctx.toggleLabel(ctx.open),
		disabled: ctx.disabled,
		className: cn("grid size-5 place-items-center rounded text-muted-foreground hover:bg-muted", className),
		onPointerDown: (event) => event.preventDefault(),
		onMouseDown: (event) => event.preventBaseUIHandler(),
		onClick: (event) => {
			event.preventBaseUIHandler();
			event.stopPropagation();
			ctx.input?.focus();
			if (ctx.open) ctx.close();
			else ctx.setOpen(true);
		},
		children: /* @__PURE__ */ jsx(ChevronDownIcon, { className: cn("transition-transform", ctx.open && "rotate-180") })
	});
}
/** The text of the first `<label>` pointing at the input (`<label htmlFor={id}>` or a wrapping label), if any. */
function nativeLabel(input) {
	return input?.labels?.[0]?.textContent?.trim() || void 0;
}
/**
* The anchored popup holding the `role="listbox"`. Focus stays in the input (arrows and Enter there drive the list), and a press on the popup keeps it there. The listbox is
* named like the input: the same labelledby ids (they win over aria-label, as on the input), else its aria-label, else the text of a `<label htmlFor={id}>` (axe
* `aria-input-field-name` wants every open listbox named).
*/
function ComboboxPopup({ className, children }) {
	const ctx = useComboboxContext("Popup");
	return /* @__PURE__ */ jsx(ComboPopup, {
		popupHeight: ctx.popupHeight,
		popupClassName: ctx.classNames.popup,
		listClassName: ctx.classNames.listbox,
		className,
		labelledBy: ctx.ariaLabelledBy,
		label: ctx.ariaLabel ?? nativeLabel(ctx.input),
		busy: ctx.status === "loading",
		children
	});
}
/** The loading, error (with Retry) and empty rows; not options, so the list model skips them. */
function ComboboxStatus({ emptyText, className }) {
	const ctx = useComboboxContext("Status");
	let row = null;
	if (ctx.status === "loading" && ctx.optionCount === 0) row = /* @__PURE__ */ jsxs(StatusRow, { children: [
		/* @__PURE__ */ jsx(SpinnerIcon, {}),
		" ",
		ctx.messages.searching
	] });
	else if (ctx.status === "error") row = /* @__PURE__ */ jsxs(StatusRow, {
		tone: "error",
		children: [ctx.error ?? ctx.messages.loadFailed, /* @__PURE__ */ jsx("button", {
			type: "button",
			className: "ms-auto rounded px-1.5 text-[12px] font-medium text-foreground underline-offset-2 hover:underline",
			onClick: ctx.retry,
			children: ctx.messages.retry
		})]
	});
	else if (ctx.status === "ready" && ctx.optionCount === 0 && !ctx.canCreate) row = /* @__PURE__ */ jsx(StatusRow, { children: emptyText ?? ctx.messages.empty });
	return /* @__PURE__ */ jsx(ComboStatusBox, {
		listEmpty: ctx.optionCount === 0 && !ctx.canCreate && !ctx.hasAction,
		className: cn(ctx.classNames.status, className),
		children: row
	});
}
/** The grouped options, matches highlighted, a trailing check on the selected one. */
function ComboboxOptions({ rows, renderItem }) {
	const ctx = useComboboxContext("Options");
	const selected = useMemo(() => new Set(ctx.selected === null ? [] : [ctx.selected]), [ctx.selected]);
	return /* @__PURE__ */ jsx(ComboOptions, {
		rows,
		selected,
		query: ctx.query,
		mark: "check",
		renderItem,
		virtual: ctx.virtual,
		optionCount: ctx.optionCount
	});
}
/** The "Create …" option after the matches (only with `onCreate` and a query that matches no label exactly). */
function ComboboxCreate({ label, className }) {
	const ctx = useComboboxContext("Create");
	if (!ctx.canCreate) return null;
	return /* @__PURE__ */ jsx(ComboCreateRow, {
		afterOptions: ctx.optionCount > 0,
		className: cn(ctx.classNames.create, className),
		children: label ? label(ctx.query.trim()) : interpolate(ctx.messages.create, { query: ctx.query.trim() })
	});
}
/** The `action` option, last in the list (only with `action`); busy while its `run` is pending. */
function ComboboxAction({ className }) {
	const ctx = useComboboxContext("Action");
	if (!ctx.hasAction) return null;
	return /* @__PURE__ */ jsx(ComboActionRow, {
		afterOptions: ctx.optionCount > 0 || ctx.canCreate,
		busy: ctx.acting,
		className: cn(ctx.classNames.action, className),
		children: ctx.actionLabel
	});
}
/** The convenience preset: Root + Field (LeadingIcon, Input, Spinner, Clear, Toggle) + Popup (Status, Options, Create, Action), nothing else. */
function ComboboxPreset({ createLabel, emptyText, renderItem, className, ...root }) {
	return /* @__PURE__ */ jsx(ComboboxRoot, {
		...root,
		children: ({ rows }) => /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs(ComboboxField, {
			className,
			children: [
				/* @__PURE__ */ jsx(ComboboxLeadingIcon, {}),
				/* @__PURE__ */ jsx(ComboboxInput, {}),
				/* @__PURE__ */ jsx(ComboboxSpinner, {}),
				/* @__PURE__ */ jsx(ComboboxClear, {}),
				/* @__PURE__ */ jsx(ComboboxToggle, {})
			]
		}), /* @__PURE__ */ jsxs(ComboboxPopup, { children: [
			/* @__PURE__ */ jsx(ComboboxStatus, { emptyText }),
			/* @__PURE__ */ jsx(ComboboxOptions, {
				rows,
				renderItem
			}),
			/* @__PURE__ */ jsx(ComboboxCreate, { label: createLabel }),
			/* @__PURE__ */ jsx(ComboboxAction, {})
		] })] })
	});
}
/** `<Combobox …/>` is the preset; the `Combobox.*` statics are the parts it is built from. */
const Combobox$1 = /* @__PURE__ */ Object.assign(ComboboxPreset, {
	Root: ComboboxRoot,
	Field: ComboboxField,
	LeadingIcon: ComboboxLeadingIcon,
	Input: ComboboxInput,
	Spinner: ComboboxSpinner,
	Clear: ComboboxClear,
	Toggle: ComboboxToggle,
	Popup: ComboboxPopup,
	Status: ComboboxStatus,
	Options: ComboboxOptions,
	Create: ComboboxCreate,
	Action: ComboboxAction
});
//#endregion
export { Combobox$1 as Combobox, ComboboxAction, ComboboxClear, ComboboxCreate, ComboboxField, ComboboxInput, ComboboxLeadingIcon, ComboboxOptions, ComboboxPopup, ComboboxRoot, ComboboxSpinner, ComboboxStatus, ComboboxToggle };
