"use client";
import { buildTimeline, threadOf } from "../core/timeline.js";
import { mentionedUserIds } from "../core/markup.js";
import { lastSeenByMessage } from "../core/reactions.js";
import { useChatFormatters } from "../react/formatters.js";
import { useChatState, useChatStore, useUserLookup } from "../react/context.js";
import { reactionItemLabel } from "./reaction-label.js";
import { AttachmentList, ChatAvatar, ReactionBar, RenderedText, SeenReceipts } from "./parts.js";
import { Composer } from "./composer.js";
import { Fragment, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Toolbar, useDefaultTimeZone, useToolbarRootContext } from "@kitora/primitives/react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { EmojiPicker } from "@kitora/pickers/ui";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
import { MessageSquareText, Pencil, Trash2 } from "lucide-react";
import { MessageScroller, MessageScrollerContent, MessageScrollerJump, MessageScrollerViewport, useMessageScroller } from "@kitora/ui/message-scroller";
import { Message, MessageActions, MessageAvatar, MessageContent, MessageHeader, MessageStatus } from "@kitora/ui/message";
import { Marker } from "@kitora/ui/marker";
//#region src/ui/message-list.tsx
/** One-click reactions in the hover bar, before the full picker. */
const QUICK_REACTIONS = [
	"👍",
	"🎉",
	"👀"
];
/** Within this distance of the bottom, new messages keep the list pinned to the bottom (the list's own value, kept on the shared engine). */
const STICK_TO_BOTTOM_PX = 80;
/** A channel's messages from the store: day dividers, author groups, unread line and read receipts, pinned to the bottom as new ones arrive. */
function MessageList({ channelId, onOpenThread, editingId: editingProp, onEditingChange, showReceipts = true, empty, className, itemClassNames, renderMessage }) {
	const state = useChatState();
	const [editingLocal, setEditingLocal] = useState(null);
	const editingId = editingProp === void 0 ? editingLocal : editingProp;
	const setEditing = onEditingChange ?? setEditingLocal;
	const timeZone = useDefaultTimeZone();
	const { all, top, timeline } = useMemo(() => {
		const all = state.messages.filter((m) => m.channelId === channelId);
		const top = all.filter((m) => m.parentId === void 0).toSorted((a, b) => a.createdAt - b.createdAt);
		return {
			all,
			top,
			timeline: buildTimeline(top, { timeZone })
		};
	}, [
		state.messages,
		channelId,
		timeZone
	]);
	const seen = useMemo(() => showReceipts ? lastSeenByMessage(top, state.reads.filter((r) => r.channelId === channelId), state.selfId) : /* @__PURE__ */ new Map(), [
		top,
		state.reads,
		state.selfId,
		channelId,
		showReceipts
	]);
	return /* @__PURE__ */ jsxs(MessageScroller, {
		threshold: STICK_TO_BOTTOM_PX,
		className: "min-h-0 flex-1",
		children: [
			/* @__PURE__ */ jsx(FollowSelfAndChannel, {
				channelId,
				newest: top.at(-1),
				selfId: state.selfId
			}),
			/* @__PURE__ */ jsx(MessageScrollerViewport, {
				label: "Messages",
				className: cn("py-2", className),
				children: /* @__PURE__ */ jsxs(MessageScrollerContent, {
					className: "min-h-full",
					children: [timeline.length === 0 ? /* @__PURE__ */ jsx("div", {
						className: "grid flex-1 place-items-center p-6 text-center text-[13px] text-muted-foreground",
						children: empty ?? "No messages yet. Say hello!"
					}) : null, /* @__PURE__ */ jsx(MessageTimeline, {
						items: timeline,
						renderMessage: (m, first) => {
							const props = {
								message: m,
								first,
								editing: editingId === m.id,
								onEditingChange: (on) => setEditing(on ? m.id : null),
								thread: onOpenThread ? threadOf(all, m.id) : void 0,
								onOpenThread,
								seenBy: seen.get(m.id),
								classNames: itemClassNames
							};
							return /* @__PURE__ */ jsx(Fragment, { children: renderMessage ? renderMessage(props) : /* @__PURE__ */ jsx(MessageItem, { ...props }) }, m.id);
						}
					})]
				})
			}),
			/* @__PURE__ */ jsx(MessageScrollerJump, { label: "Jump to latest messages" })
		]
	});
}
/**
* The list's own pinning rules on top of the shared engine: a message the reader sends brings them down even when
* scrolled up, and switching channel starts at the newest message.
*/
function FollowSelfAndChannel({ channelId, newest, selfId }) {
	const { stick } = useMessageScroller();
	const lastId = useRef(newest?.id);
	useLayoutEffect(() => {
		if (newest && newest.id !== lastId.current && newest.authorId === selfId) stick();
		lastId.current = newest?.id;
	}, [
		newest,
		selfId,
		stick
	]);
	useLayoutEffect(() => {
		stick();
	}, [channelId, stick]);
	return null;
}
/**
* One section per day, its pill sticky while that day scrolls by (Slack style), then the
* author groups. `renderMessage` draws each message (`first` = it heads its group).
*/
function MessageTimeline({ items, renderMessage, renderDay }) {
	const fmt = useChatFormatters();
	const days = [];
	for (const item of items) if (item.kind === "day") days.push({
		key: item.key,
		dayStart: item.dayStart,
		groups: []
	});
	else {
		const last = days.at(-1);
		if (last) last.groups.push(item);
		else days.push({
			key: "undated",
			groups: [item]
		});
	}
	return /* @__PURE__ */ jsx(Fragment$1, { children: days.map((d) => /* @__PURE__ */ jsxs("section", {
		"aria-label": d.dayStart === void 0 ? void 0 : fmt.day(d.dayStart),
		children: [d.dayStart === void 0 ? null : renderDay ? renderDay(d.dayStart) : /* @__PURE__ */ jsx(DayDivider, { dayStart: d.dayStart }), d.groups.map((g) => /* @__PURE__ */ jsx("div", {
			role: "group",
			children: g.messages.map((m, i) => renderMessage(m, i === 0))
		}, g.key))]
	}, d.key)) });
}
/** A rule with a centred day pill; the pill sticks to the top while its day is on screen. It is ui's sticky separator `Marker`, named by the day. */
function DayDivider({ dayStart }) {
	const label = useChatFormatters().day(dayStart);
	return /* @__PURE__ */ jsx(Marker, {
		variant: "separator",
		sticky: true,
		label,
		children: label
	});
}
/**
* One message row with its hover actions. Needs a ChatProvider. It draws through ui's store-free message parts: the row is
* `Message` (always `align="start"`, Slack style), the avatar or the hover time is `MessageAvatar`, the name and time are
* `MessageHeader`, a failed send is `MessageStatus` ("Not sent. Retry", `role="alert"`) and the hover bar is
* `MessageActions` (one toolbar: Tab enters it once, the arrow keys move between its buttons). The bar keeps the chat's own
* showing rule: it is not drawn until the row is hovered or holds the focus, so a list of rows is not a list of tab stops.
*/
function MessageItem({ message: m, first, editing, onEditingChange, thread, onOpenThread, seenBy, inThread, className, classNames, quickReactions = QUICK_REACTIONS }) {
	const store = useChatStore();
	const fmt = useChatFormatters();
	const state = useChatState();
	const author = useUserLookup()(m.authorId);
	const mine = m.authorId === state.selfId;
	const deleted = m.deletedAt !== void 0;
	const [confirmDelete, setConfirmDelete] = useState(false);
	const mentionsMe = !deleted && mentionedUserIds(m.text, state.users).includes(state.selfId);
	const time = fmt.time(m.createdAt);
	return /* @__PURE__ */ jsxs(Message, {
		align: "start",
		status: m.pending ?? "sent",
		first,
		"data-message-id": m.id,
		"data-mine": mine ? "" : void 0,
		"data-first": first ? "" : void 0,
		"data-mentioned": mentionsMe ? "" : void 0,
		"data-deleted": deleted ? "" : void 0,
		"data-editing": editing ? "" : void 0,
		"data-pending": m.pending,
		className: cn("group/msg px-4 py-0.5 hover:bg-muted/50", first && "mt-1.5 pt-1", mentionsMe && "border-s-2 border-amber-400 bg-amber-50/60 ps-[14px] hover:bg-amber-50 dark:bg-amber-400/5 dark:hover:bg-amber-400/10", m.pending === "sending" && "opacity-60", classNames?.root, className),
		onMouseLeave: () => setConfirmDelete(false),
		children: [
			/* @__PURE__ */ jsx(MessageAvatar, {
				time: m.createdAt,
				timeLabel: time,
				className: cn("w-8", classNames?.avatar),
				children: /* @__PURE__ */ jsx(ChatAvatar, {
					user: author,
					size: 32
				})
			}),
			/* @__PURE__ */ jsxs(MessageContent, {
				className: classNames?.body,
				children: [
					first ? /* @__PURE__ */ jsx(MessageHeader, {
						name: author.name,
						time: m.createdAt,
						timeLabel: time,
						className: classNames?.header
					}) : null,
					deleted ? /* @__PURE__ */ jsx("p", {
						className: "text-[13px] text-muted-foreground italic",
						children: "This message was deleted."
					}) : editing ? /* @__PURE__ */ jsx(Composer, {
						autoFocus: true,
						initialText: m.text,
						users: state.users,
						allowAttachments: false,
						submitLabel: "Save",
						placeholder: "Edit message",
						compact: true,
						className: "my-1",
						onSend: (text) => {
							if (text !== m.text) store.edit(m.id, text);
							onEditingChange?.(false);
						},
						onCancel: () => onEditingChange?.(false)
					}) : /* @__PURE__ */ jsxs("div", {
						className: "text-[13px] leading-5 break-words whitespace-pre-wrap",
						children: [/* @__PURE__ */ jsx(RenderedText, {
							text: m.text,
							users: state.users,
							selfId: state.selfId
						}), m.editedAt ? /* @__PURE__ */ jsx("span", {
							className: "ms-1 text-[11px] text-muted-foreground",
							children: "(edited)"
						}) : null]
					}),
					!deleted && m.attachments?.length ? /* @__PURE__ */ jsx(AttachmentList, { attachments: m.attachments }) : null,
					!deleted ? /* @__PURE__ */ jsx(ReactionBar, {
						reactions: m.reactions,
						selfId: state.selfId,
						users: state.users,
						onToggle: (e) => store.react(m.id, e)
					}) : null,
					m.pending === "sending" ? /* @__PURE__ */ jsx(MessageStatus, { className: "sr-only" }) : null,
					m.pending === "failed" ? /* @__PURE__ */ jsx(MessageStatus, {
						className: "mt-0.5",
						onRetry: () => store.retry(m.id)
					}) : null,
					thread && thread.replies.length > 0 && !inThread ? /* @__PURE__ */ jsx(ThreadSummary, {
						thread,
						users: state.users,
						onOpen: () => onOpenThread?.(m.id)
					}) : null,
					seenBy?.length ? /* @__PURE__ */ jsx(SeenReceipts, {
						userIds: seenBy,
						users: state.users
					}) : null
				]
			}),
			!deleted && !editing && !m.pending ? /* @__PURE__ */ jsx(MessageActions, {
				label: "Message actions",
				placement: "floating",
				visible: "always",
				className: cn("hidden group-hover/msg:flex group-focus-within/msg:flex", classNames?.actions),
				children: confirmDelete ? /* @__PURE__ */ jsxs(Fragment$1, { children: [
					/* @__PURE__ */ jsx("span", {
						className: "px-1.5 text-xs",
						children: "Delete message?"
					}),
					/* @__PURE__ */ jsx(ToolbarStop, { children: /* @__PURE__ */ jsx("button", {
						type: "button",
						className: "h-6 rounded bg-destructive px-2 text-xs font-medium text-destructive-foreground",
						onClick: () => store.remove(m.id),
						children: "Delete"
					}) }),
					/* @__PURE__ */ jsx(ToolbarStop, { children: /* @__PURE__ */ jsx("button", {
						type: "button",
						className: "h-6 rounded px-2 text-xs hover:bg-muted",
						onClick: () => setConfirmDelete(false),
						children: "Cancel"
					}) })
				] }) : /* @__PURE__ */ jsxs(Fragment$1, { children: [
					quickReactions.map((e) => /* @__PURE__ */ jsx(ToolbarStop, { children: /* @__PURE__ */ jsx("button", {
						type: "button",
						"aria-label": `React ${e}`,
						className: "grid size-6 place-items-center rounded text-[13px] hover:bg-muted",
						onClick: () => store.react(m.id, e),
						children: e
					}) }, e)),
					/* @__PURE__ */ jsx(EmojiPicker, {
						onPick: (e) => store.react(m.id, e),
						itemLabel: reactionItemLabel
					}),
					onOpenThread && !inThread ? /* @__PURE__ */ jsx(ActionButton, {
						label: "Reply in thread",
						onClick: () => onOpenThread(m.id),
						icon: /* @__PURE__ */ jsx(MessageSquareText, { className: "size-3.5" })
					}) : null,
					mine && onEditingChange ? /* @__PURE__ */ jsx(ActionButton, {
						label: "Edit",
						onClick: () => onEditingChange(true),
						icon: /* @__PURE__ */ jsx(Pencil, { className: "size-3.5" })
					}) : null,
					mine ? /* @__PURE__ */ jsx(ActionButton, {
						label: "Delete",
						onClick: () => setConfirmDelete(true),
						icon: /* @__PURE__ */ jsx(Trash2, { className: "size-3.5" }),
						danger: true
					}) : null
				] })
			}) : null
		]
	});
}
/** A button of the hover bar as one of its toolbar stops (the primitives' `Toolbar.Button` rendering it); outside a toolbar it renders as it is. */
function ToolbarStop({ children }) {
	if (!useToolbarRootContext(true)) return children;
	return /* @__PURE__ */ jsx(Toolbar.Button, { render: children });
}
function ActionButton({ label, onClick, icon, danger }) {
	return /* @__PURE__ */ jsx(ToolbarStop, { children: /* @__PURE__ */ jsx(IconName, {
		label,
		children: /* @__PURE__ */ jsx("button", {
			type: "button",
			"aria-label": label,
			onClick,
			className: cn("grid size-6 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground", danger && "hover:text-destructive"),
			children: icon
		})
	}) });
}
/** "[avatars] 3 replies  Last reply 5m ago" under a thread root. */
function ThreadSummary({ thread, users, onOpen }) {
	const fmt = useChatFormatters();
	const n = thread.replies.length;
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		onClick: onOpen,
		className: "group/thr mt-1 -ms-1 flex h-7 items-center gap-2 rounded-md border border-transparent px-1 text-xs hover:border-border hover:bg-background",
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "flex -space-x-1",
				children: thread.participantIds.slice(0, 4).map((id) => {
					const u = users.find((x) => x.id === id);
					return u ? /* @__PURE__ */ jsx(ChatAvatar, {
						user: u,
						size: 18,
						className: "ring-1 ring-background"
					}, id) : null;
				})
			}),
			/* @__PURE__ */ jsxs("span", {
				className: "font-semibold text-sky-700 tabular-nums group-hover/thr:underline dark:text-sky-400",
				children: [
					n,
					" ",
					n === 1 ? "reply" : "replies"
				]
			}),
			thread.lastAt ? /* @__PURE__ */ jsxs("span", {
				className: "text-muted-foreground",
				children: ["Last reply ", fmt.relative(thread.lastAt)]
			}) : null
		]
	});
}
//#endregion
export { DayDivider, MessageItem, MessageList, MessageTimeline, QUICK_REACTIONS, ThreadSummary };
