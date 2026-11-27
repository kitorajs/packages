import { Channel, ChatUser, Message } from "../core/model.js";
import { TimelineItem } from "../core/timeline.js";
import { ChatState, ChatStore } from "../core/store.js";
import { ChatFormatters } from "../core/formatters.js";
import { ReactNode } from "react";
//#region src/react/context.d.ts
export interface ChatProviderProps {
  /** The store every chat part below reads and writes, from `createChatStore`. */
  readonly store: ChatStore;
  /** Swap any label formatter (clock time, day heading, "5m ago", file size) for every part below. */
  readonly formatters?: Partial<ChatFormatters>;
  /** The chat parts that use the store. */
  readonly children: ReactNode;
}
/** Puts a store in context for every chat part below it. The host owns the store's lifetime. */
export declare function ChatProvider({ store, formatters, children }: ChatProviderProps): import("react/jsx-runtime").JSX.Element;
/** The store from the nearest {@link ChatProvider}; throws outside one so a missing provider is loud. */
export declare function useChatStore(): ChatStore;
/** The whole state; prefer the narrower hooks in large lists. */
export declare function useChatState(): ChatState;
/** A user lookup bound to the current state (unknown ids render as "Unknown"). */
export declare function useUserLookup(): (id: string) => ChatUser;
/** Top-level messages of a channel, oldest first, and the drawable timeline built from them. */
export declare function useChannelTimeline(channelId: string): {
  readonly messages: readonly Message[];
  readonly timeline: readonly TimelineItem[];
};
/** The root message and replies of a thread. */
export declare function useThread(rootId: string | null): {
  readonly root?: Message;
  readonly replies: readonly Message[];
};
/** Ids of the people typing in a channel right now (or in a thread, when the host scopes channels that way). */
export declare function useTyping(channelId: string): readonly string[];
/** A channel's display name: `name` for channels, the other person's name in a DM. */
export declare function useChannelTitle(channel: Channel | undefined): string;
//#endregion