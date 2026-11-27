"use client";
import { buildTimeline, threadOf } from "../core/timeline.js";
import { ChatFormattersProvider } from "./formatters.js";
import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { useDefaultTimeZone } from "@kitora/primitives/react";
import { jsx } from "react/jsx-runtime";
//#region src/react/context.tsx
const ChatContext = /* @__PURE__ */ createContext(null);
/** Puts a store in context for every chat part below it. The host owns the store's lifetime. */
function ChatProvider({ store, formatters, children }) {
	const inner = /* @__PURE__ */ jsx(ChatContext.Provider, {
		value: store,
		children
	});
	return formatters ? /* @__PURE__ */ jsx(ChatFormattersProvider, {
		formatters,
		children: inner
	}) : inner;
}
/** The store from the nearest {@link ChatProvider}; throws outside one so a missing provider is loud. */
function useChatStore() {
	const store = useContext(ChatContext);
	if (!store) throw new Error("useChatStore: wrap the chat parts in <ChatProvider store={…}>");
	return store;
}
/** The whole state; prefer the narrower hooks in large lists. */
function useChatState() {
	const store = useChatStore();
	return useSyncExternalStore(store.subscribe, store.getState, store.getState);
}
/** A user lookup bound to the current state (unknown ids render as "Unknown"). */
function useUserLookup() {
	const { users } = useChatState();
	return useMemo(() => {
		const map = new Map(users.map((u) => [u.id, u]));
		return (id) => map.get(id) ?? {
			id,
			name: "Unknown",
			handle: "unknown"
		};
	}, [users]);
}
/** Top-level messages of a channel, oldest first, and the drawable timeline built from them. */
function useChannelTimeline(channelId) {
	const { messages } = useChatState();
	const timeZone = useDefaultTimeZone();
	return useMemo(() => {
		const inChannel = messages.filter((m) => m.channelId === channelId).toSorted((a, b) => a.createdAt - b.createdAt);
		return {
			messages: inChannel,
			timeline: buildTimeline(inChannel, { timeZone })
		};
	}, [
		messages,
		channelId,
		timeZone
	]);
}
/** The root message and replies of a thread. */
function useThread(rootId) {
	const { messages } = useChatState();
	return useMemo(() => {
		if (!rootId) return { replies: [] };
		return {
			root: messages.find((m) => m.id === rootId),
			replies: threadOf(messages, rootId).replies
		};
	}, [messages, rootId]);
}
/** Ids of the people typing in a channel right now (or in a thread, when the host scopes channels that way). */
function useTyping(channelId) {
	const { typing } = useChatState();
	return useMemo(() => typing.filter((t) => t.channelId === channelId).map((t) => t.userId), [typing, channelId]);
}
/** A channel's display name: `name` for channels, the other person's name in a DM. */
function useChannelTitle(channel) {
	const state = useChatState();
	const user = useUserLookup();
	if (!channel) return "";
	if (channel.kind !== "dm") return channel.name;
	return user(channel.memberIds.find((id) => id !== state.selfId) ?? state.selfId).name;
}
//#endregion
export { ChatProvider, useChannelTimeline, useChannelTitle, useChatState, useChatStore, useThread, useTyping, useUserLookup };
