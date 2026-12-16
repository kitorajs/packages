"use client";
import { DEFAULT_TAG_DELIMITERS, addTags, splitTags } from "../core/tags.js";
import { useControllable } from "../react/controllable.js";
import { chipClass, cn, fieldClass } from "./styles.js";
import { useCollectionsMessages } from "./messages.js";
import { StatusRow, XIcon } from "./parts.js";
import { ComboCreateRow, ComboOptions, ComboPopup, ComboStatusBox, comboEntries, useStableIds } from "./combo-parts.js";
import { useComboSource } from "./combo-list.js";
import { useMemo, useRef, useState } from "react";
import { Combobox } from "@kitora/primitives/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { interpolate } from "@kitora/i18n/core";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/tags-input.tsx
/** See the file header. */
function TagsInput({ value, defaultValue = [], onChange, onReject, suggestions, placeholder: placeholderProp, id, disabled = false, invalid = false, name, form, required, onFocus, onBlur, removeLabel: removeLabelProp, className, delimiters = DEFAULT_TAG_DELIMITERS, unique, max, validate, ...aria }) {
	const msg = useCollectionsMessages();
	const placeholder = placeholderProp ?? msg.addTagPlaceholder;
	const removeLabel = removeLabelProp ?? ((tag) => interpolate(msg.removeItem, { label: tag }));
	const [tags, setTags] = useControllable(value, defaultValue, (next) => onChange?.([...next]));
	const [text, setText] = useState("");
	const [chips, setChips] = useState(null);
	const [focused, setFocused] = useState(false);
	const [dismissed, setDismissed] = useState(false);
	/** Whether the user moved to a suggestion (keys or pointer): only then Enter takes it instead of what was typed. */
	const moved = useRef(false);
	const rules = {
		delimiters,
		unique,
		max,
		validate
	};
	const suggestionItems = useMemo(() => (suggestions ?? []).filter((s) => !tags.some((t) => t.toLowerCase() === s.toLowerCase())).map((s) => ({
		id: s,
		label: s
	})), [suggestions, tags]);
	const open = focused && suggestions !== void 0 && text.trim() !== "" && !dismissed;
	const source = useComboSource({
		items: suggestionItems,
		query: text,
		open,
		creatable: true
	});
	const entries = useMemo(() => comboEntries(source.options, source.canCreate, false), [source.options, source.canCreate]);
	const stableTags = useStableIds(tags);
	const add = (candidates) => {
		const result = addTags(tags, candidates, rules);
		if (result.tags.length !== tags.length) setTags(result.tags);
		if (result.rejected.length > 0) onReject?.(result.rejected);
	};
	const write = (next) => {
		setText(next);
		setDismissed(false);
		moved.current = false;
	};
	const label = aria["aria-label"];
	const combobox = suggestions !== void 0;
	const textbox = combobox ? {} : {
		role: "textbox",
		"aria-expanded": void 0,
		"aria-haspopup": void 0,
		"aria-controls": void 0,
		"aria-autocomplete": void 0,
		"aria-activedescendant": void 0
	};
	return /* @__PURE__ */ jsxs(Combobox.Root, {
		multiple: true,
		items: entries.ids,
		itemToStringLabel: entries.label,
		filter: null,
		id,
		disabled,
		name,
		form,
		required,
		value: stableTags,
		openOnInputClick: false,
		onValueChange: (next, details) => {
			details.cancel();
			if (details.reason === "item-press") {
				const added = next.find((candidate) => !tags.includes(candidate));
				if (added === void 0) return;
				add([added === "\0collections:create" ? text : added]);
				write("");
			} else if (details.reason !== "escape-key" && next.length < tags.length) setTags(next);
		},
		inputValue: text,
		onInputValueChange: (next, details) => {
			if (details.reason !== "input-change") return;
			const { pieces, rest } = splitTags(next, delimiters);
			if (pieces.length > 0) add(pieces);
			write(rest);
		},
		open,
		onOpenChange: (next, details) => {
			if (!next && details.reason !== "item-press") setDismissed(true);
			if (details.reason === "item-press") details.cancel();
		},
		onItemHighlighted: (_item, details) => {
			if (details.reason !== "none") moved.current = true;
		},
		children: [/* @__PURE__ */ jsxs(Combobox.Chips, {
			ref: setChips,
			"aria-disabled": disabled || void 0,
			"data-invalid": invalid ? "" : void 0,
			className: cn(fieldClass, "flex-wrap py-[3px]", className),
			children: [tags.map((tag, index) => /* @__PURE__ */ jsxs(Combobox.Chip, {
				className: chipClass,
				children: [/* @__PURE__ */ jsx(TruncatedText, {
					measure: "rest",
					children: tag
				}), disabled ? null : /* @__PURE__ */ jsx(Combobox.ChipRemove, {
					"aria-label": removeLabel(tag),
					className: "grid size-4 place-items-center rounded-sm text-muted-foreground hover:bg-foreground/10 hover:text-foreground",
					children: /* @__PURE__ */ jsx(XIcon, { className: "size-3" })
				})]
			}, `${tag}:${index}`)), /* @__PURE__ */ jsx(Combobox.Input, {
				...textbox,
				"aria-label": aria["aria-label"],
				...aria["aria-labelledby"] === void 0 ? {} : { "aria-labelledby": aria["aria-labelledby"] },
				...aria["aria-describedby"] === void 0 ? {} : { "aria-describedby": aria["aria-describedby"] },
				"aria-invalid": invalid || void 0,
				spellCheck: false,
				placeholder: tags.length === 0 ? placeholder : "",
				onKeyDown: (event) => {
					if (event.key === "Enter" && text.trim() !== "" && !(open && moved.current)) {
						event.preventBaseUIHandler();
						event.preventDefault();
						add([text]);
						write("");
					} else if (event.key === "Escape" && text !== "") write("");
				},
				onPaste: (event) => {
					const pasted = event.clipboardData.getData("text");
					const { pieces, rest } = splitTags(text + pasted, delimiters);
					if (pieces.length === 0) return;
					event.preventDefault();
					add(pieces);
					write(rest);
				},
				onFocus: (event) => {
					setFocused(true);
					onFocus?.(event);
				},
				onBlur: (event) => {
					setFocused(false);
					if (text.trim() !== "") {
						add([text]);
						write("");
					}
					onBlur?.(event);
				},
				className: "h-5 min-w-12 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
			})]
		}), combobox ? /* @__PURE__ */ jsxs(ComboPopup, {
			popupHeight: 240,
			labelledBy: aria["aria-labelledby"],
			label,
			anchor: chips,
			children: [
				/* @__PURE__ */ jsx(ComboStatusBox, {
					listEmpty: source.options.length === 0 && !source.canCreate,
					children: source.status === "ready" && source.options.length === 0 && !source.canCreate ? /* @__PURE__ */ jsx(StatusRow, { children: msg.noSuggestions }) : null
				}),
				/* @__PURE__ */ jsx(ComboOptions, {
					rows: source.rows,
					selected: /* @__PURE__ */ new Set(),
					query: text,
					mark: "none"
				}),
				source.canCreate ? /* @__PURE__ */ jsx(ComboCreateRow, {
					afterOptions: source.options.length > 0,
					children: interpolate(msg.addItem, { query: text.trim() })
				}) : null
			]
		}) : null]
	});
}
//#endregion
export { TagsInput };
