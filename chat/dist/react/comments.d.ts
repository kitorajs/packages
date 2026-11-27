import { ChatUser, CommentAnchor, CommentThread } from "../core/model.js";
import { CommentAction } from "../core/comments.js";
import { ReactNode } from "react";
//#region src/react/comments.d.ts
/** The comment threads, the active thread and the draft, with the actions the comment parts call. Returned by {@link useComments}. */
export interface CommentsApi {
  readonly threads: readonly CommentThread[];
  readonly users: readonly ChatUser[];
  readonly selfId: string;
  readonly activeId: string | null;
  setActive(id: string | null): void;
  /** An anchor waiting for its first comment (the "new comment" card). */
  readonly draft: CommentAnchor | null;
  startDraft(anchor: CommentAnchor): void;
  cancelDraft(): void;
  /** Creates the drafted thread with its first comment. */
  submitDraft(text: string): void;
  reply(threadId: string, text: string): void;
  resolve(threadId: string): void;
  reopen(threadId: string): void;
  deleteComment(threadId: string, commentId: string): void;
  dispatch(action: CommentAction): void;
}
/** The seed threads, people and change callback {@link useComments} runs on. */
export interface UseCommentsOptions {
  readonly initial?: readonly CommentThread[];
  readonly users: readonly ChatUser[];
  readonly selfId: string;
  /** Called with the new list after every change: persist or sync it. */
  readonly onChange?: (threads: readonly CommentThread[], action: CommentAction) => void;
  readonly now?: () => number;
}
/** Holds comment threads in a reducer and exposes the actions the comment parts call. */
export declare function useComments({ initial, users, selfId, onChange, now }: UseCommentsOptions): CommentsApi;
/** Shares a {@link useComments} result with the comment parts below it (`CommentableText`, `CommentsRail` or your own). */
export declare function CommentsProvider({ value, children }: {
  /** The comments state to share, from {@link useComments}. */
  readonly value: CommentsApi;
  /** The comment parts that read it. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The comments state from the nearest {@link CommentsProvider}; throws outside one. */
export declare function useCommentsContext(): CommentsApi;
//#endregion