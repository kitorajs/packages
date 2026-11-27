//#region src/core/types.d.ts
/** Any value JSON can carry: tool arguments and tool results are this, never `unknown` blobs. */
export type JsonValue = string | number | boolean | null | readonly JsonValue[] | {
  readonly [key: string]: JsonValue;
};
/** Who wrote a message: `user`, `assistant` or `system`. */
export type ChatRole = "user" | "assistant" | "system";
/** Plain or markdown text; the assistant's streams in through `text-delta` chunks. */
export interface TextPart {
  readonly type: "text";
  readonly text: string;
}
/** The model's visible thinking, shown folded; `done` flips when the answer starts. */
export interface ReasoningPart {
  readonly type: "reasoning";
  readonly text: string;
  readonly done: boolean;
  /** How long the model thought, ms, once `done`. */
  readonly durationMs?: number;
}
/**
 * Lifecycle of one tool call, in order: `pending` (the model asked, nothing ran yet, e.g. waiting
 * for approval) → `running` → `result` or `error`. A call may skip `pending` and start `running`.
 */
export type ToolStatus = "pending" | "running" | "result" | "error";
/** One tool call in a reply: its name, arguments, lifecycle status, and result or error. */
export interface ToolCallPart {
  readonly type: "tool-call";
  readonly id: string;
  readonly name: string;
  readonly args: JsonValue;
  readonly status: ToolStatus;
  readonly result?: JsonValue;
  readonly error?: string;
  readonly startedAt?: number;
  readonly endedAt?: number;
}
/** One cited document; the text cites it by its 1-based position as `[1]`. */
export interface Source {
  readonly id: string;
  readonly title: string;
  readonly url: string;
  readonly snippet?: string;
  readonly siteName?: string;
}
/** The documents a reply cites; the text points at them as `[1]`, `[2]`. */
export interface SourcesPart {
  readonly type: "sources";
  readonly sources: readonly Source[];
}
/** What an artifact holds, which decides how its panel previews it. */
export type ArtifactKind = "code" | "document" | "html";
/** A standalone piece of output (a file, a page, a document) opened beside the chat. */
export interface Artifact {
  readonly id: string;
  readonly title: string;
  readonly kind: ArtifactKind;
  readonly content: string;
  /** Language of a `code` artifact, for the label and the file name. */
  readonly language?: string;
}
/** A reference from a message to an artifact; the artifact's body lives in the part so a thread is self-contained. */
export interface ArtifactPart {
  readonly type: "artifact";
  readonly artifact: Artifact;
}
/** One typed piece of a message: text, reasoning, a tool call, sources or an artifact. */
export type MessagePart = TextPart | ReasoningPart | ToolCallPart | SourcesPart | ArtifactPart;
/** A file the user attached; `url` is whatever the host can show (an object URL, a CDN link). */
export interface Attachment {
  readonly id: string;
  readonly name: string;
  readonly size: number;
  readonly mime: string;
  readonly url?: string;
}
/** `streaming` while chunks arrive; `stopped` when the user hit Stop; `error` when the stream failed. */
export type MessageStatus = "complete" | "streaming" | "stopped" | "error";
/** A rating on an assistant reply: thumbs `up` or `down`. */
export type Feedback = "up" | "down";
/** One message of a conversation, made of typed parts, with its parent in the thread tree. */
export interface ChatMessage {
  readonly id: string;
  readonly role: ChatRole;
  /** The message this one answers or follows; null for the first message of a thread. */
  readonly parentId: string | null;
  readonly parts: readonly MessagePart[];
  readonly attachments?: readonly Attachment[];
  readonly createdAt: number;
  readonly status: MessageStatus;
  readonly error?: string;
  readonly feedback?: Feedback;
}
/** One unit of an adapter's stream; `applyChunk` folds each into the streaming assistant message. */
export type ChatChunk = {
  readonly type: "text-delta";
  readonly delta: string;
} | {
  readonly type: "reasoning-delta";
  readonly delta: string;
} | {
  readonly type: "reasoning-end";
  readonly durationMs: number;
} | {
  readonly type: "tool-call";
  readonly id: string;
  readonly name: string;
  readonly args: JsonValue;
  readonly status?: "pending" | "running";
} | {
  readonly type: "tool-running";
  readonly id: string;
} | {
  readonly type: "tool-result";
  readonly id: string;
  readonly result: JsonValue;
} | {
  readonly type: "tool-error";
  readonly id: string;
  readonly error: string;
} | {
  readonly type: "sources";
  readonly sources: readonly Source[];
} | {
  readonly type: "artifact";
  readonly artifact: Artifact;
} | {
  readonly type: "error";
  readonly message: string;
};
/** What the store hands an adapter: the active path up to (not including) the reply being generated. */
export interface ChatRequest {
  readonly messages: readonly ChatMessage[];
  readonly conversationId?: string;
}
/**
 * The one seam to a backend. Anything that can turn a request into an async stream of chunks works:
 * a fetch to an SSE endpoint, a WebSocket, a local model, the scripted fake. Stop is the `signal`
 * aborting; an adapter should end its iterator promptly when it does.
 */
export interface ChatAdapter {
  stream(request: ChatRequest, signal: AbortSignal): AsyncIterable<ChatChunk>;
}
//#endregion