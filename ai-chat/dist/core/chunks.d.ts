import { ChatChunk, ChatMessage } from "./types.js";
//#region src/core/chunks.d.ts
/** One stream step; `now` stamps tool start and end times. */
export declare function applyChunk(message: ChatMessage, chunk: ChatChunk, now?: number): ChatMessage;
/**
 * Settles a message whose stream ended: open reasoning closes, tool calls still
 * pending or running become errors with `reason` (so no card spins forever after Stop).
 */
export declare function finalizeMessage(message: ChatMessage, status: "complete" | "stopped" | "error", reason: string): ChatMessage;
/** The message's plain text (its text parts joined), what Copy puts on the clipboard. */
export declare function messageText(message: ChatMessage): string;
//#endregion