import { Comment, CommentAnchor, CommentThread } from "./model.js";
//#region src/core/comments.d.ts
/** Which threads a comments list shows: the closed set the rail's tabs offer. */
export declare const COMMENT_FILTERS: readonly ["open", "resolved", "all"];
/** Which comment threads a list shows: `open`, `resolved` or `all`. */
export type CommentFilter = (typeof COMMENT_FILTERS)[number];
/** Whether `thread` belongs under `filter`. */
export declare function matchesCommentFilter(thread: CommentThread, filter: CommentFilter): boolean;
/** A change to a set of comment threads, applied by {@link commentsReducer}. */
export type CommentAction = {
  readonly type: "create";
  readonly id: string;
  readonly anchor: CommentAnchor;
  readonly comment: Comment;
} | {
  readonly type: "reply";
  readonly threadId: string;
  readonly comment: Comment;
} | {
  readonly type: "edit";
  readonly threadId: string;
  readonly commentId: string;
  readonly text: string;
  readonly at: number;
} | {
  readonly type: "delete-comment";
  readonly threadId: string;
  readonly commentId: string;
} | {
  readonly type: "resolve";
  readonly threadId: string;
  readonly userId: string;
  readonly at: number;
} | {
  readonly type: "reopen";
  readonly threadId: string;
};
/**
 * Applies one action. Replying to a resolved thread reopens it (the GitHub / Google Docs rule:
 * a new message means the conversation is live again). Deleting a thread's last comment removes
 * the thread. Unknown ids are a no-op that returns the same array.
 */
export declare function commentsReducer(threads: readonly CommentThread[], action: CommentAction): readonly CommentThread[];
/** A piece of a block's text, marked with the ids of the open range threads covering it. */
export interface HighlightPiece {
  readonly text: string;
  readonly start: number;
  readonly threadIds: readonly string[];
}
/**
 * Splits `text` at every range boundary of the given threads so overlapping comments each get
 * their own highlight. Ranges are clamped to the text; empty or inverted ranges are ignored.
 */
export declare function highlightPieces(text: string, threads: readonly CommentThread[]): HighlightPiece[];
//#endregion