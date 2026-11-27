import { ChatMessage } from "./types.js";
//#region src/core/thread.d.ts
/** Key of the virtual parent of first messages in `children` / `selected`. */
export declare const ROOT_KEY = "$root";
/** A conversation as a tree of messages, with the selected child at every fork; the visible conversation follows those selections. */
export interface ChatThread {
  readonly messages: {
    readonly [id: string]: ChatMessage;
  };
  /** Child ids per parent id (ROOT_KEY for first messages), in creation order. */
  readonly children: {
    readonly [parentKey: string]: readonly string[];
  };
  /** Selected child id per parent; missing means the newest child. */
  readonly selected: {
    readonly [parentKey: string]: string;
  };
}
/** A thread with no messages. */
export declare const emptyThread: () => ChatThread;
/** The visible conversation: root → leaf along the selected branches. */
export declare function activePath(thread: ChatThread): ChatMessage[];
/** The messages from the root down to and including `id`, oldest first; empty for an unknown id. */
export declare function pathTo(thread: ChatThread, id: string): ChatMessage[];
/** Adds `message` under its parent and selects it, so the new branch becomes the visible one. */
export declare function appendMessage(thread: ChatThread, message: ChatMessage): ChatThread;
/** Replaces one message through `update`; an unknown id returns the thread unchanged. */
export declare function updateMessage(thread: ChatThread, id: string, update: (message: ChatMessage) => ChatMessage): ChatThread;
/** Where a message sits among its alternatives: 0-based `index` of `count`, plus the ids in order. */
export interface Siblings {
  readonly index: number;
  readonly count: number;
  readonly ids: readonly string[];
}
/** The siblings of a message (the alternatives at its fork) and its position among them. */
export declare function siblingsOf(thread: ChatThread, id: string): Siblings;
/** Makes `id` the selected alternative at its fork; its own selected descendants come back with it. */
export declare function selectBranch(thread: ChatThread, id: string): ChatThread;
/** Steps to the previous (-1) or next (+1) alternative of `id`, clamped at the ends. */
export declare function stepBranch(thread: ChatThread, id: string, delta: -1 | 1): ChatThread;
/** Builds a thread from a linear list (each message's parentId must point at the one before). */
export declare function threadFrom(messages: readonly ChatMessage[]): ChatThread;
//#endregion