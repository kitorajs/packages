"use client";
import { activePath } from "../core/thread.js";
import { ChatStore } from "../core/store.js";
import { createContext, useContext, useMemo, useState, useSyncExternalStore } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/chat.tsx
/** Creates the store on first render (later option changes are ignored, like `useState`'s initializer) and re-renders on every change. */
function useChat(options) {
	const [store] = useState(() => new ChatStore(options));
	return useChatStore(store);
}
/** Subscribes to a store the host created itself (one per conversation, kept in a map, …). */
function useChatStore(store) {
	const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
	return {
		store,
		state,
		messages: useMemo(() => activePath(state.thread), [state.thread])
	};
}
const ChatContext = /* @__PURE__ */ createContext(null);
/** Hands a chat controller to the styled parts below it. */
function ChatProvider({ value, children }) {
	return /* @__PURE__ */ jsx(ChatContext.Provider, {
		value,
		children
	});
}
/** The nearest ChatProvider's controller; throws outside one, since every styled part needs it. */
function useChatContext() {
	const ctx = useContext(ChatContext);
	if (!ctx) throw new Error("@kitora/ai-chat: wrap the chat parts in <ChatProvider value={useChat(…)}>");
	return ctx;
}
//#endregion
export { ChatProvider, useChat, useChatContext, useChatStore };
