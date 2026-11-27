"use client";
import { Popup } from "../react/popup.js";
import { useMention } from "../react/mention.js";
import { cn, rowClass, surfaceClass } from "./styles.js";
import { ItemContent, SpinnerIcon, StatusRow, optionIndexOf } from "./parts.js";
import { MENTION_MESSAGES } from "./mention-messages.js";
import { useLayoutEffect, useRef, useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { useMessages } from "@kitora/i18n/react";
import { Input } from "@kitora/ui/input";
import { Textarea } from "@kitora/ui/textarea";
//#region src/ui/mention.tsx
/** The active row's fill, the same `data-highlighted` look the Combobox rows have. */
const ACTIVE_ROW_CLASS = "data-[highlighted]:bg-[color:var(--dk-menu-hl-bg,var(--accent))] data-[highlighted]:text-[color:var(--dk-menu-hl-fg,var(--accent-foreground))]";
/** Default popup list height (8 rows and a bit). */
const DEFAULT_POPUP_HEIGHT = 240;
/** See the file header. */
function Mention({ triggers, value, defaultValue, onChange, onMention, singleLine = false, rows = 3, placeholder, disabled, readOnly, id, name, limit, popupHeight = DEFAULT_POPUP_HEIGHT, debounceMs, renderItem, messages: localMessages, className, classNames = {}, style, ...aria }) {
	const messages = useMessages(MENTION_MESSAGES, localMessages);
	const fieldRef = useRef(null);
	const [field, setField] = useState(null);
	const [pendingCaret, setPendingCaret] = useState(null);
	const mention = useMention({
		triggers,
		value,
		defaultValue,
		onChange,
		onMention,
		limit,
		debounceMs,
		onCaret: setPendingCaret
	});
	useLayoutEffect(() => {
		if (pendingCaret === null) return;
		fieldRef.current?.setSelectionRange(pendingCaret, pendingCaret);
		setPendingCaret(null);
	}, [pendingCaret]);
	const ref = (el) => {
		fieldRef.current = el;
		setField(el);
	};
	const common = {
		...mention.fieldProps,
		...aria,
		id,
		name,
		placeholder,
		disabled,
		readOnly,
		autoComplete: "off",
		"data-mention-field": "",
		"data-mentioning": mention.open ? "" : void 0,
		className: cn(classNames.field, className),
		style
	};
	const listLabel = mention.trigger?.label ?? messages.suggestions;
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [singleLine ? /* @__PURE__ */ jsx(Input, {
		ref,
		...common
	}) : /* @__PURE__ */ jsx(Textarea, {
		ref,
		rows,
		...common
	}), /* @__PURE__ */ jsx(Popup, {
		open: mention.open,
		anchor: field,
		placement: "bottom-start",
		onOutside: mention.close,
		className: classNames.popup,
		children: /* @__PURE__ */ jsxs("div", {
			id: mention.listId,
			role: "listbox",
			"aria-label": listLabel,
			"aria-busy": mention.status === "loading" || void 0,
			tabIndex: -1,
			"data-mention-list": "",
			className: cn(surfaceClass, "w-64"),
			style: { maxHeight: popupHeight },
			onMouseDown: (event) => event.preventDefault(),
			children: [
				/* @__PURE__ */ jsx("div", {
					role: "presentation",
					className: "contents",
					onClick: (event) => {
						const index = optionIndexOf(event.target);
						const item = index === null ? void 0 : mention.options[index];
						if (item) mention.pick(item);
					},
					children: mention.options.map((item, index) => /* @__PURE__ */ jsx("div", {
						id: mention.optionId(index),
						role: "option",
						tabIndex: -1,
						"aria-selected": index === mention.active,
						"aria-disabled": item.disabled || void 0,
						"data-index": index,
						"data-highlighted": index === mention.active ? "" : void 0,
						"data-mention-option": "",
						className: cn(rowClass, ACTIVE_ROW_CLASS, "cursor-pointer", classNames.option),
						onPointerMove: () => {
							if (!item.disabled && index !== mention.active) mention.setActive(index);
						},
						children: renderItem ? renderItem(item, {
							selected: index === mention.active,
							disabled: item.disabled === true,
							query: mention.match?.query ?? ""
						}) : /* @__PURE__ */ jsx(ItemContent, {
							item,
							query: mention.match?.query ?? ""
						})
					}, item.id))
				}),
				mention.status === "loading" && mention.options.length === 0 ? /* @__PURE__ */ jsxs(StatusRow, { children: [/* @__PURE__ */ jsx(SpinnerIcon, {}), messages.loading] }) : null,
				mention.status === "error" ? /* @__PURE__ */ jsxs(StatusRow, {
					tone: "error",
					children: [mention.error ?? messages.loadFailed, /* @__PURE__ */ jsx("button", {
						type: "button",
						className: "ms-auto underline underline-offset-2",
						onClick: mention.retry,
						children: messages.retry
					})]
				}) : null,
				mention.status === "ready" && mention.options.length === 0 ? /* @__PURE__ */ jsx(StatusRow, { children: messages.empty }) : null
			]
		})
	})] });
}
//#endregion
export { Mention };
