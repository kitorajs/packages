"use client";
import { buildTimeline } from "../core/timeline.js";
import { mentionedUserIds } from "../core/markup.js";
import { unreadCount } from "../core/reactions.js";
import { useChannelTitle, useChatState, useChatStore, useThread, useTyping, useUserLookup } from "../react/context.js";
import { useControllable } from "../react/controllable.js";
import { useChatShortcuts } from "../react/shortcuts.js";
import { ChatAvatar, DISPLAY_PRESENCE, TypingIndicator } from "./parts.js";
import { Composer } from "./composer.js";
import { MessageItem, MessageList, MessageTimeline } from "./message-list.js";
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useDefaultTimeZone } from "@kitora/primitives/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { PresenceDot } from "@kitora/display";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
import { Hash, Lock, Users, WifiOff, X } from "lucide-react";
import { TruncatedText } from "@kitora/ui/truncate";
import { MessageScroller, MessageScrollerContent, MessageScrollerJump, MessageScrollerViewport, useMessageScroller } from "@kitora/ui/message-scroller";
import { Marker, MarkerContent } from "@kitora/ui/marker";
import { EnsureOverlayUi, Sheet } from "@kitora/overlay";
import { Sidebar, SidebarLayout, SidebarNav, SidebarProvider, SidebarStyles, SidebarTrigger, useSidebar } from "@kitora/sidebar";
//#region src/ui/chat-app.tsx
const ChatRootContext = /* @__PURE__ */ createContext(null);
/** The sidebar kit's width band under a {@link ChatRoot} (`desktop`, `tablet`, `phone`), null outside one. */
const SidebarBandContext = /* @__PURE__ */ createContext(null);
/** Reads the band from the sidebar provider and shares it with parts that may also run without one. */
function SidebarBandBridge({ children }) {
	return /* @__PURE__ */ jsx(SidebarBandContext.Provider, {
		value: useSidebar().band,
		children
	});
}
/** The nearest {@link ChatRoot}'s open channel and thread, or null outside one (parts then need props). */
function useChatRoot() {
	return useContext(ChatRootContext);
}
/** The sidebar kit's icon names the channel rows use, mapped to their icons. */
const CHANNEL_ICONS = {
	hash: Hash,
	lock: Lock
};
/** The channel list's starting width; the sidebar kit lets the reader resize it. */
const SIDEBAR_WIDTH_PX = 224;
/** The thread panel's width beside the channel. */
const THREAD_WIDTH_PX = 340;
/**
* The container every composed chat starts from: holds the open channel and thread (switching
* channel closes the thread) and the sidebar kit's provider the channel list and layout run on.
* Carries `data-thread-open` for styling.
*/
function ChatRoot({ channelId: channelProp, defaultChannelId, onChannelChange, threadId: threadProp, defaultThreadId = null, onThreadChange, sidebarLabel = "Conversations", className, children }) {
	const state = useChatState();
	const [picked, setPicked] = useControllable({
		value: channelProp,
		defaultValue: defaultChannelId,
		onChange: (id) => id !== void 0 && onChannelChange?.(id)
	});
	const [threadId, setThreadId] = useControllable({
		value: threadProp,
		defaultValue: defaultThreadId,
		onChange: onThreadChange
	});
	const channelId = picked ?? state.channels[0]?.id;
	const value = useMemo(() => ({
		channelId,
		setChannelId: (id) => {
			setPicked(id);
			setThreadId(null);
		},
		threadId,
		setThreadId
	}), [
		channelId,
		setPicked,
		threadId,
		setThreadId
	]);
	return /* @__PURE__ */ jsxs(ChatRootContext.Provider, {
		value,
		children: [/* @__PURE__ */ jsx(SidebarStyles, {}), /* @__PURE__ */ jsx(SidebarProvider, {
			icons: CHANNEL_ICONS,
			label: sidebarLabel,
			defaultState: { width: SIDEBAR_WIDTH_PX },
			children: /* @__PURE__ */ jsx(SidebarBandBridge, { children: /* @__PURE__ */ jsx("div", {
				"data-thread-open": threadId ? "" : void 0,
				className: cn("relative flex h-full min-h-0 overflow-hidden bg-background text-foreground", className),
				children
			}) })
		})]
	});
}
/** Slack's split: channels (public and private), then direct messages. Pass `sections` to regroup. */
const DEFAULT_CHANNEL_SECTIONS = [{
	label: "Channels",
	kinds: ["channel", "private"]
}, {
	label: "Direct messages",
	kinds: ["dm"]
}];
/** Chat presence onto the sidebar kit's presence set (its "busy" is our "do not disturb"). */
const SIDEBAR_PRESENCE = {
	online: "online",
	away: "away",
	dnd: "busy",
	offline: "offline"
};
/** The row link a channel gets; navigation is intercepted, the link only gives the row a real anchor. */
const channelHref = (id) => `#chat-${id}`;
/**
* Channels and direct messages as the sidebar kit's nav: unread rows bold, mention pills, muted
* rows, DM presence, collapsible sections. Needs the sidebar provider a {@link ChatRoot} supplies.
*/
function ChannelList({ activeId: activeProp, onSelect: onSelectProp, sections = DEFAULT_CHANNEL_SECTIONS, className }) {
	const state = useChatState();
	const root = useChatRoot();
	const activeId = activeProp ?? root?.channelId ?? "";
	const onSelect = onSelectProp ?? root?.setChannelId;
	const nav = useMemo(() => {
		const users = new Map(state.users.map((u) => [u.id, u]));
		const item = (c) => {
			const ordered = state.messages.filter((m) => m.channelId === c.id).toSorted((a, b) => a.createdAt - b.createdAt);
			const reads = state.reads.filter((r) => r.channelId === c.id);
			const unread = c.id === activeId ? 0 : unreadCount(ordered, reads, state.selfId);
			const readAt = reads.find((r) => r.userId === state.selfId);
			const from = readAt ? ordered.findIndex((m) => m.id === readAt.messageId) + 1 : 0;
			const mentions = c.id === activeId ? 0 : c.kind === "dm" ? unread : ordered.slice(from).filter((m) => m.authorId !== state.selfId && mentionedUserIds(m.text, state.users).includes(state.selfId)).length;
			const other = c.kind === "dm" ? users.get(c.memberIds.find((id) => id !== state.selfId) ?? state.selfId) : void 0;
			return {
				id: c.id,
				label: other ? other.name : c.name,
				href: channelHref(c.id),
				icon: other ? other.avatarUrl ? {
					src: other.avatarUrl,
					alt: ""
				} : {
					initials: other.name.slice(0, 1).toUpperCase(),
					color: other.color
				} : { name: c.kind === "private" ? "lock" : "hash" },
				...other?.presence ? { presence: SIDEBAR_PRESENCE[other.presence] } : {},
				...c.muted ? { muted: true } : {},
				badge: {
					unread: unread > 0 && !c.muted,
					...mentions > 0 ? { mentions } : {}
				},
				data: c
			};
		};
		return sections.map((s) => ({
			id: s.label,
			label: s.label,
			sortable: false,
			nestable: false,
			items: state.channels.filter((c) => s.kinds.includes(c.kind)).map(item)
		}));
	}, [
		state,
		activeId,
		sections
	]);
	return /* @__PURE__ */ jsx("div", {
		className: cn("text-[13px]", className),
		children: /* @__PURE__ */ jsx(SidebarNav, {
			nav,
			activeId,
			onNavigate: (navItem, event) => {
				event.preventDefault();
				onSelect?.(navItem.id);
			}
		})
	});
}
/** The other person in a DM channel (yourself in a self-DM), or undefined for a channel. */
function useDmPartner(channel) {
	const state = useChatState();
	const user = useUserLookup();
	return channel?.kind === "dm" ? user(channel.memberIds.find((id) => id !== state.selfId) ?? state.selfId) : void 0;
}
function ChannelIcon({ kind, className }) {
	return kind === "private" ? /* @__PURE__ */ jsx(Lock, { className }) : /* @__PURE__ */ jsx(Hash, { className });
}
/** The workspace badge, name and your presence: the usual top of a channel list. */
function WorkspaceHeader({ name, className }) {
	const state = useChatState();
	const me = useUserLookup()(state.selfId);
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex items-center gap-2 border-b px-1 pb-2 text-[13px]", className),
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "grid size-6 place-items-center rounded-md bg-primary text-[11px] font-bold text-primary-foreground",
				children: name[0]
			}),
			/* @__PURE__ */ jsx(TruncatedText, {
				className: "flex-1 font-semibold",
				children: name
			}),
			me.presence ? /* @__PURE__ */ jsx(PresenceDot, {
				presence: DISPLAY_PRESENCE[me.presence],
				className: "size-2.5"
			}) : null
		]
	});
}
/** The channel list's panel: the sidebar kit's `Sidebar` (resizable, a sheet on phones) with an optional header. */
function ChatSidebar({ header, children, className }) {
	return /* @__PURE__ */ jsx(Sidebar, {
		header,
		className,
		children
	});
}
/** The sidebar kit's `SidebarLayout`: list, channel, and the open thread in its `aside` slot. */
function ChatLayout({ sidebar, thread, className, children }) {
	const root = useChatRoot();
	const desktop = useSidebar().band === "desktop";
	const open = Boolean(root?.threadId) && thread !== void 0;
	return /* @__PURE__ */ jsxs(SidebarLayout, {
		sidebar,
		aside: open && desktop ? thread : void 0,
		asideWidth: THREAD_WIDTH_PX,
		contentRegion: "chat",
		contentLabel: "Conversation",
		className: cn("min-w-0 flex-1", className),
		children: [children, open && !desktop ? /* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(Sheet, {
			open: true,
			onOpenChange: (o) => o ? void 0 : root?.setThreadId(null),
			side: "end",
			width: THREAD_WIDTH_PX,
			title: "Thread",
			bodyClassName: "p-0",
			children: thread
		}) }) : null]
	});
}
const ChannelContext = /* @__PURE__ */ createContext(null);
/** The nearest {@link ChannelRoot}'s channel and edit state; throws outside one so a missing root is loud. */
function useChannelPart() {
	const value = useContext(ChannelContext);
	if (!value) throw new Error("useChannelPart: put channel parts inside <ChannelRoot> (or use <ChannelView>)");
	return value;
}
/** One channel's frame: shares its id and inline-edit state with the parts inside, and marks it read while shown. */
function ChannelRoot({ channelId: channelProp, onOpenThread: openProp, loading, className, children }) {
	const root = useChatRoot();
	const channelId = channelProp ?? root?.channelId;
	if (!channelId) return /* @__PURE__ */ jsx("div", {
		className: cn("grid flex-1 place-items-center text-[13px] text-muted-foreground", className),
		children: loading ?? "Loading…"
	});
	return /* @__PURE__ */ jsx(ChannelFrame, {
		channelId,
		onOpenThread: openProp ?? root?.setThreadId,
		className,
		children
	}, channelId);
}
function ChannelFrame({ channelId, onOpenThread, className, children }) {
	const store = useChatStore();
	const state = useChatState();
	const channel = state.channels.find((c) => c.id === channelId);
	const title = useChannelTitle(channel);
	const other = useDmPartner(channel);
	const [editingId, setEditingId] = useState(null);
	const latestId = useMemo(() => state.messages.filter((m) => m.channelId === channelId && m.parentId === void 0).reduce((a, m) => m.createdAt > a.at ? {
		id: m.id,
		at: m.createdAt
	} : a, {
		id: "",
		at: 0
	}).id, [state.messages, channelId]);
	useEffect(() => {
		if (latestId) store.markRead(channelId);
	}, [
		store,
		channelId,
		latestId
	]);
	const value = useMemo(() => ({
		channelId,
		channel,
		title,
		other,
		editingId,
		setEditingId,
		onOpenThread
	}), [
		channelId,
		channel,
		title,
		other,
		editingId,
		onOpenThread
	]);
	return /* @__PURE__ */ jsx(ChannelContext.Provider, {
		value,
		children: /* @__PURE__ */ jsx("section", {
			"aria-label": title,
			"data-channel-id": channelId,
			"data-kind": channel?.kind,
			className: cn("flex min-h-0 min-w-0 flex-1 flex-col bg-background", className),
			children
		})
	});
}
/** The channel bar: icon or avatar, name, topic, a connecting notice, member count, then `actions`. */
function ChannelHeader({ actions, className }) {
	const state = useChatState();
	const { channel, title, other } = useChannelPart();
	const sidebar = useContext(SidebarBandContext);
	return /* @__PURE__ */ jsxs("header", {
		"data-connected": state.connected ? "" : void 0,
		className: cn("flex h-11 shrink-0 items-center gap-2 border-b px-4", className),
		children: [
			sidebar !== null && sidebar !== "desktop" ? /* @__PURE__ */ jsx(SidebarTrigger, { label: "Conversations" }) : null,
			other ? /* @__PURE__ */ jsx(ChatAvatar, {
				user: other,
				size: 20,
				presence: true
			}) : /* @__PURE__ */ jsx(ChannelIcon, {
				kind: channel?.kind ?? "channel",
				className: "size-4 text-muted-foreground"
			}),
			/* @__PURE__ */ jsx(TruncatedText, {
				render: (props) => /* @__PURE__ */ jsx("h2", {
					...props,
					children: props.children
				}),
				className: "shrink-0 text-sm font-semibold",
				children: title
			}),
			channel?.topic ? /* @__PURE__ */ jsx(TruncatedText, {
				render: /* @__PURE__ */ jsx("p", {}),
				className: "hidden border-s ps-2 text-xs text-muted-foreground md:block",
				children: channel.topic
			}) : null,
			/* @__PURE__ */ jsxs("div", {
				className: "ms-auto flex shrink-0 items-center gap-2 whitespace-nowrap",
				children: [
					!state.connected ? /* @__PURE__ */ jsxs("span", {
						className: "flex items-center gap-1 text-xs text-amber-700 dark:text-amber-400",
						children: [/* @__PURE__ */ jsx(WifiOff, { className: "size-3.5" }), " Connecting…"]
					}) : null,
					channel && channel.kind !== "dm" ? /* @__PURE__ */ jsx(IconName, {
						label: `${channel.memberIds.length} members`,
						hint: true,
						children: /* @__PURE__ */ jsxs("span", {
							className: "flex items-center gap-1 text-xs text-muted-foreground tabular-nums",
							children: [/* @__PURE__ */ jsx(Users, { className: "size-3.5" }), channel.memberIds.length]
						})
					}) : null,
					actions
				]
			})
		]
	});
}
/** The channel's message list, bound to the channel's edit state and thread opener. */
function ChannelMessages(props) {
	const { channelId, channel, title, editingId, setEditingId, onOpenThread } = useChannelPart();
	return /* @__PURE__ */ jsx(MessageList, {
		channelId,
		onOpenThread,
		editingId,
		onEditingChange: setEditingId,
		empty: `This is the very beginning of ${channel?.kind === "dm" ? `your conversation with ${title}` : `#${title}`}.`,
		...props
	});
}
/** The strip under the list that holds the typing line and the composer. */
function ChannelFooter({ className, children }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("shrink-0 px-4 pb-3", className),
		children
	});
}
/** "Ana is typing…" for this channel. */
function ChannelTyping({ className }) {
	const state = useChatState();
	const { channelId } = useChannelPart();
	return /* @__PURE__ */ jsx(TypingIndicator, {
		userIds: useTyping(channelId),
		users: state.users,
		className: cn("px-1", className)
	});
}
/** The composer bound to this channel: sends, signals typing, ↑ edits your last message. */
function ChannelComposer(props) {
	const store = useChatStore();
	const state = useChatState();
	const { channelId, channel, title, setEditingId } = useChannelPart();
	const lastMine = () => state.messages.filter((m) => m.channelId === channelId && m.authorId === state.selfId && m.parentId === void 0 && m.deletedAt === void 0).toSorted((a, b) => a.createdAt - b.createdAt).at(-1)?.id ?? null;
	return /* @__PURE__ */ jsx(Composer, {
		users: state.users,
		placeholder: `Message ${channel?.kind === "dm" ? title : `#${title}`}`,
		onSend: (text, attachments) => store.send({
			channelId,
			text,
			attachments
		}),
		onTypingChange: (t) => store.setTyping(channelId, t),
		onEditLast: () => setEditingId(lastMine()),
		...props
	});
}
/** The preset: header + message list + typing line + composer, made only of the channel parts above. */
function ChannelView({ channelId, onOpenThread, headerActions, className, classNames }) {
	return /* @__PURE__ */ jsxs(ChannelRoot, {
		channelId,
		onOpenThread,
		className,
		children: [
			/* @__PURE__ */ jsx(ChannelHeader, {
				actions: headerActions,
				className: classNames?.header
			}),
			/* @__PURE__ */ jsx(ChannelMessages, { className: classNames?.messages }),
			/* @__PURE__ */ jsxs(ChannelFooter, {
				className: classNames?.footer,
				children: [/* @__PURE__ */ jsx(ChannelTyping, {}), /* @__PURE__ */ jsx(ChannelComposer, { className: classNames?.composer })]
			})
		]
	});
}
/** The side panel for one thread: the root message, a replies divider, replies and a reply composer. Escape closes. */
function ThreadPanel({ rootId: rootProp, onClose: closeProp, className }) {
	const chatRoot = useChatRoot();
	const rootId = rootProp ?? chatRoot?.threadId ?? null;
	return rootId ? /* @__PURE__ */ jsx(ThreadBody, {
		rootId,
		onClose: closeProp ?? (() => chatRoot?.setThreadId(null)),
		className
	}, rootId) : null;
}
function ThreadBody({ rootId, onClose, className }) {
	const store = useChatStore();
	const state = useChatState();
	const { root, replies } = useThread(rootId);
	const [editingId, setEditingId] = useState(null);
	const channel = state.channels.find((c) => c.id === root?.channelId);
	const title = useChannelTitle(channel);
	const timeZone = useDefaultTimeZone();
	const timeline = useMemo(() => buildTimeline(replies, {
		includeReplies: true,
		timeZone
	}), [replies, timeZone]);
	useChatShortcuts("thread", [{
		key: "Escape",
		id: "close",
		title: "Close thread",
		inputs: "ignore",
		run: onClose
	}]);
	return /* @__PURE__ */ jsxs("aside", {
		"aria-label": "Thread",
		"data-thread-id": rootId,
		className: cn("flex h-full min-h-0 w-full min-w-0 flex-col border-s bg-background", className),
		children: [
			/* @__PURE__ */ jsxs("header", {
				className: "flex h-11 shrink-0 items-center gap-2 border-b px-3",
				children: [
					/* @__PURE__ */ jsx("h2", {
						className: "text-sm font-semibold",
						children: "Thread"
					}),
					channel ? /* @__PURE__ */ jsx(TruncatedText, {
						className: "text-xs text-muted-foreground",
						children: channel.kind === "dm" ? title : `#${title}`
					}) : null,
					/* @__PURE__ */ jsx("button", {
						type: "button",
						"aria-label": "Close thread",
						onClick: onClose,
						className: "ms-auto grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground",
						children: /* @__PURE__ */ jsx(X, { className: "size-4" })
					})
				]
			}),
			/* @__PURE__ */ jsxs(MessageScroller, {
				className: "min-h-0 flex-1",
				children: [
					/* @__PURE__ */ jsx(FollowOwnReplies, {
						newest: replies.at(-1),
						selfId: state.selfId
					}),
					/* @__PURE__ */ jsx(MessageScrollerViewport, {
						label: "Thread replies",
						className: "py-2",
						children: /* @__PURE__ */ jsxs(MessageScrollerContent, { children: [
							root ? /* @__PURE__ */ jsx(MessageItem, {
								message: root,
								first: true,
								inThread: true
							}) : /* @__PURE__ */ jsx("p", {
								className: "p-4 text-[13px] text-muted-foreground",
								children: "This thread no longer exists."
							}),
							/* @__PURE__ */ jsxs(Marker, {
								className: "my-2 py-0 text-[11px]",
								children: [/* @__PURE__ */ jsxs(MarkerContent, {
									className: "tabular-nums",
									children: [
										replies.length,
										" ",
										replies.length === 1 ? "reply" : "replies"
									]
								}), /* @__PURE__ */ jsx("span", {
									"aria-hidden": true,
									className: "h-px flex-1 bg-border"
								})]
							}),
							/* @__PURE__ */ jsx(MessageTimeline, {
								items: timeline.filter((t) => t.kind === "group"),
								renderMessage: (m, first) => /* @__PURE__ */ jsx(MessageItem, {
									message: m,
									first,
									inThread: true,
									editing: editingId === m.id,
									onEditingChange: (on) => setEditingId(on ? m.id : null)
								}, m.id)
							})
						] })
					}),
					/* @__PURE__ */ jsx(MessageScrollerJump, { label: "Jump to latest reply" })
				]
			}),
			root ? /* @__PURE__ */ jsx("div", {
				className: "shrink-0 px-3 pb-3",
				children: /* @__PURE__ */ jsx(Composer, {
					users: state.users,
					placeholder: "Reply…",
					showToolbar: false,
					onSend: (text, attachments) => store.send({
						channelId: root.channelId,
						parentId: root.id,
						text,
						attachments
					})
				})
			}) : null
		]
	});
}
/** A reply the reader sends brings the thread down to it, even when they had scrolled up. */
function FollowOwnReplies({ newest, selfId }) {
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
	return null;
}
/**
* The preset: channel list + channel view + thread panel, made only of the public parts. The list
* and the thread run on the sidebar kit's layout (the list becomes a sheet on phones, the thread
* an overlay sheet off desktops).
*/
function ChatApp({ initialChannelId, defaultChannelId, className, classNames, workspaceName = "Workspace", headerActions, ...root }) {
	return /* @__PURE__ */ jsx(ChatRoot, {
		defaultChannelId: defaultChannelId ?? initialChannelId,
		className,
		...root,
		children: /* @__PURE__ */ jsx(ChatLayout, {
			sidebar: /* @__PURE__ */ jsx(ChatSidebar, {
				header: /* @__PURE__ */ jsx(WorkspaceHeader, { name: workspaceName }),
				className: classNames?.sidebar,
				children: /* @__PURE__ */ jsx(ChannelList, {})
			}),
			thread: /* @__PURE__ */ jsx(ThreadPanel, { className: classNames?.thread }),
			children: /* @__PURE__ */ jsx(ChannelView, {
				headerActions,
				className: classNames?.channel
			})
		})
	});
}
/** Every chat part under one name, for `<Chat.Root>` / `<Chat.Messages>` style composition. */
const Chat = {
	Root: ChatRoot,
	Layout: ChatLayout,
	Sidebar: ChatSidebar,
	ChannelList,
	WorkspaceHeader,
	Channel: ChannelView,
	ChannelRoot,
	ChannelHeader,
	Messages: ChannelMessages,
	Footer: ChannelFooter,
	Typing: ChannelTyping,
	Composer: ChannelComposer,
	Thread: ThreadPanel
};
//#endregion
export { ChannelComposer, ChannelFooter, ChannelHeader, ChannelList, ChannelMessages, ChannelRoot, ChannelTyping, ChannelView, Chat, ChatApp, ChatLayout, ChatRoot, ChatSidebar, DEFAULT_CHANNEL_SECTIONS, ThreadPanel, WorkspaceHeader, useChannelPart, useChatRoot };
