import { ChatUser } from "./model.js";
//#region src/core/markup.d.ts
/** One parsed piece of message markup: plain text, a styled run, a mention, a link or a line break. */
export type Segment = {
  readonly kind: "text";
  readonly text: string;
} | {
  readonly kind: "bold" | "italic" | "strike" | "code";
  readonly text: string;
} | {
  readonly kind: "mention";
  readonly handle: string;
  readonly userId?: string;
} | {
  readonly kind: "link";
  readonly href: string;
} | {
  readonly kind: "break";
};
/** Formatting marks the composer toolbar can wrap a selection in, with their delimiter. */
export declare const FORMAT_MARKS: {
  readonly bold: "*";
  readonly italic: "_";
  readonly strike: "~";
  readonly code: "`";
};
/** A formatting mark the composer can wrap a selection in: `bold`, `italic`, `strike` or `code`. */
export type FormatMark = keyof typeof FORMAT_MARKS;
/**
 * Parses `text` into segments. A mention resolves to a user when `users` holds that handle
 * (case-insensitive); an unknown `@name` stays a mention without `userId`, so the UI can draw it
 * muted instead of linking nowhere.
 */
export declare function parseMarkup(text: string, users?: readonly ChatUser[]): Segment[];
/** The user ids a message mentions (deduplicated, in order). */
export declare function mentionedUserIds(text: string, users: readonly ChatUser[]): string[];
/**
 * The `@query` being typed at `caret`, if any: what a mention autocomplete filters on. Returns
 * the query and where the `@` sits so the pick can replace exactly that span.
 */
export declare function mentionQueryAt(text: string, caret: number): {
  readonly query: string;
  readonly start: number;
} | null;
/** Replaces the `@query` span at `start..caret` with `@handle ` and returns the new text and caret. */
export declare function insertMention(text: string, start: number, caret: number, handle: string): {
  readonly text: string;
  readonly caret: number;
};
/**
 * Wraps `text[start..end]` in a format mark, or unwraps it when it is already wrapped. With an
 * empty selection it inserts a pair of marks and puts the caret between them.
 */
export declare function toggleMark(text: string, start: number, end: number, mark: FormatMark): {
  readonly text: string;
  readonly start: number;
  readonly end: number;
};
/** Users whose handle or name starts with (or contains) `query`, prefix matches first, at most `limit`. */
export declare function filterMentionCandidates(users: readonly ChatUser[], query: string, limit?: number): ChatUser[];
//#endregion