//#region src/core/comments.ts
/** Which threads a comments list shows: the closed set the rail's tabs offer. */
const COMMENT_FILTERS = [
	"open",
	"resolved",
	"all"
];
/** Whether `thread` belongs under `filter`. */
function matchesCommentFilter(thread, filter) {
	return filter === "all" ? true : filter === "open" ? !thread.resolved : thread.resolved;
}
/**
* Applies one action. Replying to a resolved thread reopens it (the GitHub / Google Docs rule:
* a new message means the conversation is live again). Deleting a thread's last comment removes
* the thread. Unknown ids are a no-op that returns the same array.
*/
function commentsReducer(threads, action) {
	switch (action.type) {
		case "create": return [...threads, {
			id: action.id,
			anchor: action.anchor,
			comments: [action.comment],
			resolved: false
		}];
		case "reply": return update(threads, action.threadId, (t) => ({
			...t,
			comments: [...t.comments, action.comment],
			resolved: false,
			resolvedBy: void 0,
			resolvedAt: void 0
		}));
		case "edit": return update(threads, action.threadId, (t) => ({
			...t,
			comments: t.comments.map((c) => c.id === action.commentId ? {
				...c,
				text: action.text,
				editedAt: action.at
			} : c)
		}));
		case "delete-comment": return update(threads, action.threadId, (t) => ({
			...t,
			comments: t.comments.filter((c) => c.id !== action.commentId)
		})).filter((t) => t.comments.length > 0);
		case "resolve": return update(threads, action.threadId, (t) => ({
			...t,
			resolved: true,
			resolvedBy: action.userId,
			resolvedAt: action.at
		}));
		case "reopen": return update(threads, action.threadId, (t) => ({
			...t,
			resolved: false,
			resolvedBy: void 0,
			resolvedAt: void 0
		}));
	}
}
function update(threads, id, fn) {
	if (!threads.some((t) => t.id === id)) return threads;
	return threads.map((t) => t.id === id ? fn(t) : t);
}
/**
* Splits `text` at every range boundary of the given threads so overlapping comments each get
* their own highlight. Ranges are clamped to the text; empty or inverted ranges are ignored.
*/
function highlightPieces(text, threads) {
	const ranges = threads.flatMap((t) => {
		if (t.anchor.kind !== "range") return [];
		const start = Math.max(0, Math.min(text.length, t.anchor.start));
		const end = Math.max(0, Math.min(text.length, t.anchor.end));
		return end > start ? [{
			id: t.id,
			start,
			end
		}] : [];
	});
	const cuts = [.../* @__PURE__ */ new Set([
		0,
		text.length,
		...ranges.flatMap((r) => [r.start, r.end])
	])].toSorted((a, b) => a - b);
	const out = [];
	for (let i = 0; i < cuts.length - 1; i++) {
		const start = cuts[i] ?? 0;
		const end = cuts[i + 1] ?? start;
		if (end <= start) continue;
		out.push({
			text: text.slice(start, end),
			start,
			threadIds: ranges.filter((r) => r.start <= start && r.end >= end).map((r) => r.id)
		});
	}
	return out;
}
//#endregion
export { COMMENT_FILTERS, commentsReducer, highlightPieces, matchesCommentFilter };
