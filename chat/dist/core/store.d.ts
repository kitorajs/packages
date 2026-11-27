import { Channel, ChatUser, Message, MessageDraft, ReadState } from "./model.js";
import { ChatAdapter } from "./adapter.js";
//#region src/core/store.d.ts
/** A remote typing signal is dropped after this long without a refresh. */
export declare const TYPING_TTL_MS = 6000;
/** Our own "still typing" signal is re-sent at most this often while keys keep coming. */
export declare const TYPING_THROTTLE_MS = 3000;
/** A remote user typing in a channel, until the time the signal expires. */
export interface TypingEntry {
  readonly channelId: string;
  readonly userId: string;
  readonly until: number;
}
export interface ChatState {
  /** The signed-in user's id. */
  readonly selfId: string;
  /** Whether the adapter reports a live connection. */
  readonly connected: boolean;
  /** Every known user. */
  readonly users: readonly ChatUser[];
  /** Every loaded channel. */
  readonly channels: readonly Channel[];
  /** Every loaded message across channels, in arrival order; views sort and filter. */
  readonly messages: readonly Message[];
  /** Every user's read position, one per user and channel. */
  readonly reads: readonly ReadState[];
  /** Who is typing where right now; entries drop out when they expire. */
  readonly typing: readonly TypingEntry[];
}
/** The chat state behind subscribe / getState, with the commands that change it optimistically. */
export interface ChatStore {
  getState(): ChatState;
  subscribe(listener: () => void): () => void;
  /** Optimistically adds the message as `sending`; marks it `failed` if the adapter rejects. */
  send(draft: MessageDraft): Message;
  retry(messageId: string): void;
  edit(messageId: string, text: string): void;
  remove(messageId: string): void;
  react(messageId: string, emoji: string): void;
  /** Call on every composer keystroke (and with false on send / blur); throttled internally. */
  setTyping(channelId: string, typing: boolean): void;
  markRead(channelId: string): void;
  user(id: string): ChatUser | undefined;
  /** Disconnects from the adapter now and drops every listener (connection otherwise follows subscribers). */
  destroy(): void;
}
/** The adapter and identity {@link createChatStore} runs on. */
export interface CreateChatStoreOptions {
  readonly adapter: ChatAdapter;
  readonly selfId: string;
  /** Id generator for optimistic messages; defaults to a time + random id. */
  readonly newId?: () => string;
  readonly now?: () => number;
}
/** Creates a chat store over an adapter: optimistic sends with retry, reactions, typing and read receipts. */
export declare function createChatStore({ adapter, selfId, newId, now }: CreateChatStoreOptions): ChatStore;
//#endregion