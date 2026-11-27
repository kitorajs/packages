import { Channel, ChatUser, Message, ReadState } from "./model.js";
import { ChatAdapter } from "./adapter.js";
//#region src/core/fake-adapter.d.ts
/** Seed data and behaviour for {@link createFakeAdapter}. */
export interface FakeAdapterOptions {
  readonly users: readonly ChatUser[];
  readonly channels: readonly Channel[];
  readonly messages?: readonly Message[];
  readonly reads?: readonly ReadState[];
  /** The signed-in user; bots never speak as them. */
  readonly selfId: string;
  /** Round-trip delay for every command. */
  readonly latencyMs?: number;
  /** When true, members of a channel type and reply after you post there. */
  readonly autoReply?: boolean;
  /** Lines bots pick from; `{name}` becomes the sender's first name. */
  readonly replies?: readonly string[];
  /** Fraction (0–1) of sends that fail, to show the retry path. */
  readonly failRate?: number;
}
/** The in-memory adapter, plus controls a demo or test uses to simulate other people. */
export interface FakeAdapter extends ChatAdapter {
  /** Makes `userId` (or a random member) type for a moment and then post `text` in `channelId`. */
  simulateIncoming(channelId: string, text?: string, userId?: string): void;
  /** Toggles whether the next sends fail. */
  setFailing(failing: boolean): void;
}
/** How long a simulated person "types" before their message lands. */
export declare const FAKE_TYPING_MS = 1600;
/** Creates an in-memory `ChatAdapter` with latency, simulated typing, replies and read receipts, for demos and tests. */
export declare function createFakeAdapter(options: FakeAdapterOptions): FakeAdapter;
//#endregion