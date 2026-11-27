import { ChatMessage } from "../core/types.js";
import { ChatState, ChatStore, ChatStoreOptions } from "../core/store.js";
import { ReactNode } from "react";
//#region src/react/chat.d.ts
/** A chat store with its current state and the visible conversation, from {@link useChat} or {@link useChatStore}. */
export interface ChatController {
  readonly store: ChatStore;
  readonly state: ChatState;
  /** The visible conversation, root → leaf. */
  readonly messages: readonly ChatMessage[];
}
/** Creates the store on first render (later option changes are ignored, like `useState`'s initializer) and re-renders on every change. */
export declare function useChat(options: ChatStoreOptions): ChatController;
/** Subscribes to a store the host created itself (one per conversation, kept in a map, …). */
export declare function useChatStore(store: ChatStore): ChatController;
/** Hands a chat controller to the styled parts below it. */
export declare function ChatProvider({ value, children }: {
  /** The controller to share, from {@link useChat} or {@link useChatStore}. */
  readonly value: ChatController;
  /** The chat parts that use it. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The nearest ChatProvider's controller; throws outside one, since every styled part needs it. */
export declare function useChatContext(): ChatController;
//#endregion