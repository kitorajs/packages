"use client";
import { commentsReducer } from "../core/comments.js";
import { createContext, useCallback, useContext, useMemo, useReducer, useRef, useState } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/comments.tsx
let commentSeq = 0;
const nextId = (prefix) => `${prefix}_${Date.now().toString(36)}${(commentSeq++).toString(36)}`;
/** Holds comment threads in a reducer and exposes the actions the comment parts call. */
function useComments({ initial = [], users, selfId, onChange, now = Date.now }) {
	const [threads, rawDispatch] = useReducer(commentsReducer, initial);
	const [activeId, setActive] = useState(null);
	const [draft, setDraft] = useState(null);
	const threadsRef = useRef(threads);
	threadsRef.current = threads;
	const dispatch = useCallback((action) => {
		rawDispatch(action);
		onChange?.(commentsReducer(threadsRef.current, action), action);
	}, [onChange]);
	return useMemo(() => ({
		threads,
		users,
		selfId,
		activeId,
		setActive,
		draft,
		startDraft: (anchor) => {
			setDraft(anchor);
			setActive(null);
		},
		cancelDraft: () => setDraft(null),
		submitDraft: (text) => {
			if (!draft) return;
			const id = nextId("t");
			dispatch({
				type: "create",
				id,
				anchor: draft,
				comment: {
					id: nextId("c"),
					authorId: selfId,
					text,
					createdAt: now()
				}
			});
			setDraft(null);
			setActive(id);
		},
		reply: (threadId, text) => dispatch({
			type: "reply",
			threadId,
			comment: {
				id: nextId("c"),
				authorId: selfId,
				text,
				createdAt: now()
			}
		}),
		resolve: (threadId) => dispatch({
			type: "resolve",
			threadId,
			userId: selfId,
			at: now()
		}),
		reopen: (threadId) => dispatch({
			type: "reopen",
			threadId
		}),
		deleteComment: (threadId, commentId) => dispatch({
			type: "delete-comment",
			threadId,
			commentId
		}),
		dispatch
	}), [
		threads,
		users,
		selfId,
		activeId,
		draft,
		dispatch,
		now
	]);
}
const CommentsContext = /* @__PURE__ */ createContext(null);
/** Shares a {@link useComments} result with the comment parts below it (`CommentableText`, `CommentsRail` or your own). */
function CommentsProvider({ value, children }) {
	return /* @__PURE__ */ jsx(CommentsContext.Provider, {
		value,
		children
	});
}
/** The comments state from the nearest {@link CommentsProvider}; throws outside one. */
function useCommentsContext() {
	const api = useContext(CommentsContext);
	if (!api) throw new Error("useCommentsContext: wrap the comment parts in <CommentsProvider value={useComments(…)}>");
	return api;
}
//#endregion
export { CommentsProvider, useComments, useCommentsContext };
