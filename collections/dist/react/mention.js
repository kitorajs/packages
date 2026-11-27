"use client";
import { mentionAt, rankMentionItems, replaceMention } from "../core/mention.js";
import { useControllable } from "./controllable.js";
import { useAsyncItems } from "./async.js";
import { useId, useMemo, useState } from "react";
//#region src/react/mention.ts
/** Default number of options the popup lists. */
const DEFAULT_MENTION_LIMIT = 8;
/** See the file header. */
function useMention({ triggers, value, defaultValue = "", onChange, onMention, limit = 8, debounceMs, onCaret }) {
	const listId = useId();
	const [text, setText] = useControllable(value, defaultValue, onChange);
	const [caret, setCaret] = useState(null);
	const [focused, setFocused] = useState(false);
	const [dismissedAt, setDismissedAt] = useState(null);
	const [activeRaw, setActive] = useState(0);
	const chars = useMemo(() => triggers.map((t) => t.char), [triggers]);
	const match = focused && caret !== null ? mentionAt(text, caret, chars) : null;
	const trigger = match ? triggers.find((t) => t.char === match.trigger) ?? null : null;
	const live = match !== null && match.start !== dismissedAt;
	const remote = useAsyncItems(trigger?.loadItems, match?.query ?? "", live && trigger?.loadItems !== void 0, debounceMs);
	const options = useMemo(() => {
		if (!live || !trigger || !match) return [];
		if (trigger.loadItems) return remote.items.slice(0, limit);
		return rankMentionItems(trigger.items ?? [], match.query, limit);
	}, [
		live,
		trigger,
		match,
		remote.items,
		limit
	]);
	const status = trigger?.loadItems ? remote.status : "ready";
	const open = live && (options.length > 0 || trigger?.loadItems !== void 0 && status !== "idle");
	const enabled = options.map((item, index) => item.disabled ? -1 : index).filter((index) => index >= 0);
	const active = enabled.includes(activeRaw) ? activeRaw : enabled[0] ?? -1;
	const readCaret = (el) => setCaret(el.selectionStart ?? el.value.length);
	const pick = (item) => {
		if (!match || !trigger || item.disabled) return;
		const next = replaceMention(text, match, trigger.insert ? trigger.insert(item) : `${trigger.char}${item.label}`);
		setText(next.text);
		setCaret(next.caret);
		setActive(0);
		onCaret?.(next.caret);
		onMention?.(item, trigger.char);
	};
	const step = (delta) => {
		if (enabled.length === 0) return;
		const at = enabled.indexOf(active);
		setActive(enabled[(at + delta + enabled.length) % enabled.length] ?? 0);
	};
	const close = () => {
		if (match) setDismissedAt(match.start);
	};
	return {
		text,
		match: live ? match : null,
		trigger: live ? trigger : null,
		open,
		options,
		status,
		error: remote.error,
		retry: remote.retry,
		active,
		setActive,
		listId,
		optionId: (index) => `${listId}-${index}`,
		pick,
		close,
		fieldProps: {
			value: text,
			onChange: (event) => {
				setText(event.currentTarget.value);
				readCaret(event.currentTarget);
				setFocused(true);
				setActive(0);
				const next = mentionAt(event.currentTarget.value, event.currentTarget.selectionStart ?? event.currentTarget.value.length, chars);
				if (next === null || next.start !== dismissedAt) setDismissedAt(null);
			},
			onKeyDown: (event) => {
				if (!open || event.nativeEvent.isComposing) return;
				if (event.key === "ArrowDown" || event.key === "ArrowUp") {
					event.preventDefault();
					step(event.key === "ArrowDown" ? 1 : -1);
				} else if ((event.key === "Enter" || event.key === "Tab") && !event.shiftKey && options[active]) {
					event.preventDefault();
					pick(options[active]);
				} else if (event.key === "Escape") {
					event.preventDefault();
					event.stopPropagation();
					close();
				}
			},
			onSelect: (event) => {
				setFocused(true);
				readCaret(event.currentTarget);
			},
			onBlur: () => setFocused(false),
			"aria-autocomplete": "list",
			"aria-controls": open ? listId : void 0,
			"aria-activedescendant": open && active >= 0 && options[active] ? `${listId}-${active}` : void 0
		}
	};
}
//#endregion
export { DEFAULT_MENTION_LIMIT, useMention };
