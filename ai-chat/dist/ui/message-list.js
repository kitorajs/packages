"use client";
import { useChatContext } from "../react/chat.js";
import { useReplyAnnouncement } from "../react/use-reply-announcer.js";
import { ChatMessageView } from "./message.js";
import { useLayoutEffect } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { MessageScroller, MessageScrollerContent, MessageScrollerJump, MessageScrollerViewport, useMessageScroller } from "@kitora/ui/message-scroller";
//#region src/ui/message-list.tsx
/** Default width of the reading column, px. */
const READING_WIDTH_PX = 720;
/** Brings the reader down when they send a message (a new user message always does). */
function FollowOwnMessages() {
	const { stick } = useMessageScroller();
	const { messages } = useChatContext();
	const last = messages.at(-1);
	useLayoutEffect(() => {
		if (last?.role === "user") stick();
	}, [
		last?.id,
		last?.role,
		stick
	]);
	return null;
}
function TranscriptRoot({ children, className, threshold }) {
	return /* @__PURE__ */ jsxs(MessageScroller, {
		threshold,
		className: cn("min-h-0 flex-1", className),
		"data-transcript": "",
		children: [/* @__PURE__ */ jsx(FollowOwnMessages, {}), children]
	});
}
function TranscriptViewport({ children, className, contentClassName, maxWidth = 720 }) {
	return /* @__PURE__ */ jsx(MessageScrollerViewport, {
		label: "Conversation",
		announce: "off",
		className,
		children: /* @__PURE__ */ jsx(MessageScrollerContent, {
			className: cn("mx-auto gap-3 px-4 py-4", contentClassName),
			style: { maxWidth },
			children
		})
	});
}
function TranscriptItems({ empty, renderMessage, messageClassNames, ...options }) {
	const { messages } = useChatContext();
	if (messages.length === 0) return /* @__PURE__ */ jsx(Fragment$1, { children: empty ?? /* @__PURE__ */ jsx("p", {
		className: "py-10 text-center text-[12px] text-muted-foreground",
		children: "No messages yet. Send one to start."
	}) });
	return /* @__PURE__ */ jsx(Fragment$1, { children: messages.map((m, i) => {
		const isLast = i === messages.length - 1;
		return renderMessage ? /* @__PURE__ */ jsx("div", { children: renderMessage(m, isLast) }, m.id) : /* @__PURE__ */ jsx(ChatMessageView, {
			message: m,
			isLast,
			classNames: messageClassNames,
			...options
		}, m.id);
	}) });
}
/** A round button that scrolls back to the latest message; shown only while the reader is away. */
function TranscriptJumpToLatest({ className, label = "Jump to latest" }) {
	return /* @__PURE__ */ jsx(MessageScrollerJump, {
		label,
		className
	});
}
function TranscriptAnnouncer() {
	const { state } = useChatContext();
	const announcement = useReplyAnnouncement(state);
	return /* @__PURE__ */ jsx("div", {
		className: "sr-only",
		"aria-live": "polite",
		role: "status",
		children: announcement
	});
}
function ChatMessagesPreset({ empty, className, classNames, maxWidth, renderMessage, ...options }) {
	return /* @__PURE__ */ jsxs(TranscriptRoot, {
		className,
		children: [
			/* @__PURE__ */ jsx(TranscriptViewport, {
				className: classNames?.viewport,
				contentClassName: classNames?.content,
				maxWidth,
				children: /* @__PURE__ */ jsx(TranscriptItems, {
					empty,
					renderMessage,
					messageClassNames: classNames?.message,
					...options
				})
			}),
			/* @__PURE__ */ jsx(TranscriptAnnouncer, {}),
			/* @__PURE__ */ jsx(TranscriptJumpToLatest, { className: classNames?.jump })
		]
	});
}
/** The transcript preset, with its parts as `ChatMessages.Root`, `ChatMessages.Viewport`, … */
const ChatMessages = /* @__PURE__ */ Object.assign(ChatMessagesPreset, {
	Root: TranscriptRoot,
	Viewport: TranscriptViewport,
	Items: TranscriptItems,
	JumpToLatest: TranscriptJumpToLatest,
	Announcer: TranscriptAnnouncer
});
//#endregion
export { ChatMessages, READING_WIDTH_PX };
