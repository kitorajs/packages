import { Channel, ChatUser, Message, Presence, ReadState } from "./model.js";
//#region src/core/adapter.d.ts
/** What a `ChatAdapter` reports to the store: a snapshot, then every message, typing, read, presence and connection change. */
export type ChatEvent =
/** Initial or re-sync state; replaces what the store holds for these collections. */
{
  readonly type: "snapshot";
  readonly users: readonly ChatUser[];
  readonly channels: readonly Channel[];
  readonly messages: readonly Message[];
  readonly reads: readonly ReadState[];
} |
/** A message was created or changed (edit, delete tombstone, reactions). Matched by id. */
{
  readonly type: "message";
  readonly message: Message;
} | {
  readonly type: "typing";
  readonly channelId: string;
  readonly userId: string;
  readonly typing: boolean;
} | {
  readonly type: "read";
  readonly read: ReadState;
} | {
  readonly type: "presence";
  readonly userId: string;
  readonly presence: Presence;
} | {
  readonly type: "status";
  readonly connected: boolean;
};
/** The transport seam a host implements over its own backend; the store sends commands through it and applies the events it emits. */
export interface ChatAdapter {
  /** Starts delivering events; returns the disconnect function. Must emit a `snapshot` first. */
  connect(listener: (event: ChatEvent) => void): () => void;
  /** Persist a new message. The store already shows it as pending under `message.id`. */
  send(message: Message): Promise<void>;
  edit(messageId: string, text: string, userId: string): Promise<void>;
  remove(messageId: string, userId: string): Promise<void>;
  /** Toggle `emoji` for `userId` on a message. */
  react(messageId: string, emoji: string, userId: string): Promise<void>;
  /** Fire-and-forget typing signal; the store throttles calls. */
  typing(channelId: string, userId: string, typing: boolean): void;
  markRead(read: ReadState): void;
}
//#endregion