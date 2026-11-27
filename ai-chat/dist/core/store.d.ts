import { Attachment, ChatAdapter, ChatMessage, Feedback } from "./types.js";
import { ChatThread } from "./thread.js";
//#region src/core/store.d.ts
/** `streaming` while a reply is being written; `error` after a failed run until the next send. */
export type ChatStatus = "idle" | "streaming" | "error";
export interface ChatState {
  /** The conversation tree, with the selected branch at every fork. */
  readonly thread: ChatThread;
  /** Whether a reply is streaming, the last run failed, or the chat is idle. */
  readonly status: ChatStatus;
  /** Id of the assistant message being written, while streaming. */
  readonly streamingId: string | null;
  /** The last run's error message, until the next send; `null` otherwise. */
  readonly error: string | null;
}
/** The adapter, starting thread, ids, clock and finish callback a {@link ChatStore} runs with. */
export interface ChatStoreOptions {
  readonly adapter: ChatAdapter;
  readonly thread?: ChatThread;
  readonly conversationId?: string;
  /** Id factory; default a random UUID. Tests pass a counter. */
  readonly generateId?: () => string;
  /** Clock; default Date.now. */
  readonly now?: () => number;
  /** Called after every run settles (complete, stopped or failed), e.g. to persist the thread. */
  readonly onFinish?: (message: ChatMessage, thread: ChatThread) => void;
}
/** What an error part says when a run ended before a tool reported back. */
export declare const STOPPED_TOOL_REASON = "Stopped before the tool finished";
/** What the user sends: the text and any attachments. */
export interface SendInput {
  readonly text: string;
  readonly attachments?: readonly Attachment[];
}
/** The framework-free chat controller: owns a thread, runs the adapter and folds its stream into the reply; send, stop, regenerate, edit, branch and feedback go through it. */
export declare class ChatStore {
  private state;
  private readonly listeners;
  private controller;
  private readonly options;
  private readonly id;
  private readonly now;
  constructor(options: ChatStoreOptions);
  subscribe: (listener: () => void) => (() => void);
  getSnapshot: () => ChatState;
  private set;
  /** The visible conversation. */
  messages(): ChatMessage[];
  /** Replaces the whole thread (switching conversations); stops any running reply first. */
  load(thread: ChatThread): void;
  /** Appends a user message after the visible leaf and streams the reply. */
  send(input: SendInput): Promise<void>;
  private sendUnder;
  /** Edit-and-resend: a new user message beside `userId` (same parent) with `text`, then a fresh reply. The old branch stays reachable. */
  edit(userId: string, text: string): Promise<void>;
  /** A new answer beside `assistantId`, generated from the same history. */
  regenerate(assistantId: string): Promise<void>;
  /** Aborts the running reply; what streamed so far stays, marked `stopped`. */
  stop(): void;
  selectBranch(id: string): void;
  stepBranch(id: string, delta: -1 | 1): void;
  /** Sets or clears (`null`) a thumbs rating; the same value twice clears it. */
  setFeedback(id: string, feedback: Feedback | null): void;
  /** Streams an assistant reply as a child of `parentId`, whose path is the request's history. */
  private run;
}
//#endregion