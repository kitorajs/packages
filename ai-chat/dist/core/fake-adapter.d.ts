import { ChatAdapter, ChatChunk, ChatRequest } from "./types.js";
//#region src/core/fake-adapter.d.ts
/** One scripted step: a raw chunk, a pause, or a text streamed as small deltas. */
export type ScriptStep = ChatChunk | {
  readonly type: "wait";
  readonly ms: number;
} | {
  readonly type: "stream-text";
  readonly text: string;
} | {
  readonly type: "stream-reasoning";
  readonly text: string;
  readonly durationMs?: number;
} | {
  readonly type: "throw";
  readonly message: string;
};
/** The script and timing {@link createScriptedAdapter} replies with. */
export interface ScriptedAdapterOptions {
  /** The reply for a request; may vary with the last user message. */
  readonly script: (request: ChatRequest) => readonly ScriptStep[];
  /** Pause between streamed deltas, ms; default 18. Zero streams synchronously (tests). */
  readonly tokenDelayMs?: number;
  /** Pause before the first chunk, ms ("time to first token"); default 350. */
  readonly firstTokenMs?: number;
}
/** Pause between streamed deltas, in ms, when `tokenDelayMs` is not set. */
export declare const DEFAULT_TOKEN_DELAY_MS = 18;
/** Pause before the first chunk, in ms, when `firstTokenMs` is not set. */
export declare const DEFAULT_FIRST_TOKEN_MS = 350;
/** Resolves after `ms`, or rejects with an AbortError as soon as `signal` aborts. */
export declare function sleep(ms: number, signal: AbortSignal): Promise<void>;
/** Splits text into word-sized deltas that keep their whitespace, the way model tokens arrive. */
export declare function tokenize(text: string): string[];
/** The last user message's text in a request, for scripts that answer by keyword. */
export declare function lastUserText(request: ChatRequest): string;
/** Creates a `ChatAdapter` that streams scripted replies with realistic timing, for demos and tests; nothing leaves the page. */
export declare function createScriptedAdapter(options: ScriptedAdapterOptions): ChatAdapter;
//#endregion