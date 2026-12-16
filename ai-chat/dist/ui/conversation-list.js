"use client";
import { groupConversations } from "../core/conversations.js";
import { useControllable } from "../react/use-controllable.js";
import { useScopedShortcut } from "../react/use-shortcut.js";
import { CHAT_ICON_BUTTON_CLASS } from "./icon-class.js";
import { useMemo, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { useCurrentTime, useDefaultTimeZone } from "@kitora/primitives/react";
import { MessageSquare, Pencil, Pin, PinOff, Plus, Search, Trash2 } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { IconButton } from "@kitora/ui/icon-button";
import { TruncatedText } from "@kitora/ui/truncate";
import { useRoving } from "@kitora/keyboard/roving";
import { Button } from "@kitora/ui/button";
/**
* Selects the rename field's text once, when it mounts. A module-level function keeps one identity,
* so React calls it only on mount and unmount; an inline `ref={(el) => el?.select()}` is a new
* callback each render, React re-runs it on every commit, and each keystroke would re-select the
* whole title so the next key replaced it.
*/
function selectOnMount(el) {
	el?.select();
}
function Row({ item, active, renaming, setRenaming, onSelect, onRename, onDelete, onTogglePin, className }) {
	const [title, setTitle] = useState(item.title);
	const commit = () => {
		setRenaming(false);
		if (title.trim() && title.trim() !== item.title) onRename?.(item.id, title.trim());
		else setTitle(item.title);
	};
	if (renaming) return /* @__PURE__ */ jsx("input", {
		ref: selectOnMount,
		value: title,
		onChange: (e) => setTitle(e.target.value),
		onBlur: commit,
		onKeyDown: (e) => {
			if (e.key === "Enter") commit();
			if (e.key === "Escape") {
				setTitle(item.title);
				setRenaming(false);
			}
		},
		"aria-label": "Conversation title",
		className: "h-7 w-full rounded-md border bg-background px-2 text-[13px] outline-none focus:ring-2 focus:ring-ring"
	});
	return /* @__PURE__ */ jsxs("div", {
		className: cn("group/row relative flex h-7 items-center rounded-md text-[13px] transition-colors", active ? "bg-muted font-medium text-foreground" : "text-foreground/80 hover:bg-muted/60", className),
		"data-conversation-id": item.id,
		"data-active": active ? "" : void 0,
		"data-pinned": item.pinned ? "" : void 0,
		children: [/* @__PURE__ */ jsx("button", {
			type: "button",
			"data-conversation-row": true,
			"data-roving-item": "",
			"data-roving-label": item.title,
			"aria-current": active ? "page" : void 0,
			onClick: () => onSelect(item.id),
			onDoubleClick: () => onRename && setRenaming(true),
			className: "flex h-full min-w-0 flex-1 items-center rounded-md px-2 text-start outline-none focus-visible:ring-2 focus-visible:ring-ring",
			children: /* @__PURE__ */ jsx(TruncatedText, {
				side: "inline-end",
				children: item.title
			})
		}), /* @__PURE__ */ jsxs("span", {
			className: cn("absolute end-0.5 flex items-center rounded-md bg-gradient-to-l rtl:bg-gradient-to-r from-muted from-70% ps-3 opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100", active && "opacity-100"),
			children: [
				onTogglePin ? /* @__PURE__ */ jsx(IconButton, {
					size: "xs",
					label: item.pinned ? "Unpin" : "Pin",
					onClick: () => onTogglePin(item.id),
					className: cn(CHAT_ICON_BUTTON_CLASS, "size-6"),
					children: item.pinned ? /* @__PURE__ */ jsx(PinOff, {}) : /* @__PURE__ */ jsx(Pin, {})
				}) : null,
				onRename ? /* @__PURE__ */ jsx(IconButton, {
					size: "xs",
					label: "Rename",
					onClick: () => setRenaming(true),
					className: cn(CHAT_ICON_BUTTON_CLASS, "size-6"),
					children: /* @__PURE__ */ jsx(Pencil, {})
				}) : null,
				onDelete ? /* @__PURE__ */ jsx(IconButton, {
					size: "xs",
					label: "Delete",
					onClick: () => onDelete(item.id),
					className: cn(CHAT_ICON_BUTTON_CLASS, "size-6 hover:text-red-600"),
					children: /* @__PURE__ */ jsx(Trash2, {})
				}) : null
			]
		})]
	});
}
/** The conversation sidebar: search, New chat, and conversations grouped by recency (Pinned, Today, Yesterday…) with pin, rename and delete. */
function ConversationList({ conversations, activeId = null, onSelect, onNew, onRename, onDelete, onTogglePin, now, query: queryProp, defaultQuery = "", onQueryChange, renderRow, className, classNames }) {
	const [query, setQuery] = useControllable(queryProp, defaultQuery, onQueryChange);
	const clock = useCurrentTime();
	const timeZone = useDefaultTimeZone();
	const groups = useMemo(() => groupConversations(conversations, now ?? clock, query, timeZone), [
		conversations,
		now,
		clock,
		query,
		timeZone
	]);
	const { ref: listRef } = useRoving();
	const [renamingId, setRenamingId] = useState(null);
	const navRef = useRef(null);
	useScopedShortcut("conversations", navRef, {
		key: "F2",
		id: "rename",
		title: "Rename conversation",
		run: () => {
			const row = navRef.current?.ownerDocument.activeElement?.closest("[data-conversation-id]");
			const id = row && navRef.current?.contains(row) ? row.dataset.conversationId : void 0;
			if (id !== void 0) setRenamingId(id);
		}
	}, Boolean(onRename) && !renderRow);
	return /* @__PURE__ */ jsxs("nav", {
		ref: navRef,
		"aria-label": "Conversations",
		className: cn("flex h-full min-h-0 flex-col bg-muted/30", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: cn("flex flex-col gap-1.5 p-2", classNames?.header),
			children: [onNew ? /* @__PURE__ */ jsxs(Button, {
				type: "button",
				variant: "outline",
				size: "sm",
				onClick: onNew,
				className: "justify-start",
				children: [/* @__PURE__ */ jsx(Plus, { className: "size-3.5" }), "New chat"]
			}) : null, /* @__PURE__ */ jsxs("label", {
				className: "flex h-7 items-center gap-1.5 rounded-md border bg-background px-2 text-[13px] focus-within:ring-2 focus-within:ring-ring/30",
				children: [/* @__PURE__ */ jsx(Search, { className: "size-3.5 shrink-0 text-muted-foreground" }), /* @__PURE__ */ jsx("input", {
					value: query,
					onChange: (e) => setQuery(e.target.value),
					placeholder: "Search chats",
					"aria-label": "Search chats",
					className: "min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
				})]
			})]
		}), /* @__PURE__ */ jsx("div", {
			ref: listRef,
			className: cn("min-h-0 flex-1 overflow-y-auto px-2 pb-2", classNames?.list),
			children: groups.length === 0 ? /* @__PURE__ */ jsxs("div", {
				className: "flex flex-col items-center gap-1.5 py-8 text-center text-[12px] text-muted-foreground",
				children: [/* @__PURE__ */ jsx(MessageSquare, { className: "size-4" }), query ? `No chats match "${query}"` : "No conversations yet"]
			}) : groups.map((g) => /* @__PURE__ */ jsxs("section", {
				"aria-label": g.label,
				className: cn("mb-2", classNames?.group),
				"data-group": g.id,
				children: [/* @__PURE__ */ jsx("h3", {
					className: "px-2 pt-2 pb-1 text-[11px] font-medium text-muted-foreground",
					children: g.label
				}), g.items.map((c) => renderRow ? /* @__PURE__ */ jsx("div", { children: renderRow(c, c.id === activeId) }, c.id) : /* @__PURE__ */ jsx(Row, {
					item: c,
					active: c.id === activeId,
					renaming: renamingId === c.id,
					setRenaming: (next) => setRenamingId(next ? c.id : null),
					onSelect,
					onRename,
					onDelete,
					onTogglePin,
					className: classNames?.row
				}, c.id))]
			}, g.id))
		})]
	});
}
//#endregion
export { ConversationList };
