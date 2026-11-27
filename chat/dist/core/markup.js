//#region src/core/markup.ts
/** Formatting marks the composer toolbar can wrap a selection in, with their delimiter. */
const FORMAT_MARKS = {
	bold: "*",
	italic: "_",
	strike: "~",
	code: "`"
};
const TOKEN = /`([^`\n]+)`|\*([^*\n]+)\*|(?<![\w])_([^_\n]+)_(?![\w])|~([^~\n]+)~|(?<![\w@])@([a-z0-9][a-z0-9._-]*)|(https?:\/\/[^\s<>]+[^\s<>.,;:!?)\]'"])|(\n)/gi;
/**
* Parses `text` into segments. A mention resolves to a user when `users` holds that handle
* (case-insensitive); an unknown `@name` stays a mention without `userId`, so the UI can draw it
* muted instead of linking nowhere.
*/
function parseMarkup(text, users = []) {
	const byHandle = new Map(users.map((u) => [u.handle.toLowerCase(), u.id]));
	const out = [];
	let last = 0;
	for (const m of text.matchAll(TOKEN)) {
		const at = m.index;
		if (at > last) out.push({
			kind: "text",
			text: text.slice(last, at)
		});
		const [, code, bold, italic, strike, handle, href] = m;
		if (code !== void 0) out.push({
			kind: "code",
			text: code
		});
		else if (bold !== void 0) out.push({
			kind: "bold",
			text: bold
		});
		else if (italic !== void 0) out.push({
			kind: "italic",
			text: italic
		});
		else if (strike !== void 0) out.push({
			kind: "strike",
			text: strike
		});
		else if (handle !== void 0) out.push({
			kind: "mention",
			handle,
			userId: byHandle.get(handle.toLowerCase())
		});
		else if (href !== void 0) out.push({
			kind: "link",
			href
		});
		else out.push({ kind: "break" });
		last = at + m[0].length;
	}
	if (last < text.length) out.push({
		kind: "text",
		text: text.slice(last)
	});
	return out;
}
/** The user ids a message mentions (deduplicated, in order). */
function mentionedUserIds(text, users) {
	const ids = parseMarkup(text, users).flatMap((s) => s.kind === "mention" && s.userId ? [s.userId] : []);
	return [...new Set(ids)];
}
/**
* The `@query` being typed at `caret`, if any: what a mention autocomplete filters on. Returns
* the query and where the `@` sits so the pick can replace exactly that span.
*/
function mentionQueryAt(text, caret) {
	const before = text.slice(0, caret);
	const m = /(^|[\s(])@([a-z0-9._-]*)$/i.exec(before);
	if (!m) return null;
	return {
		query: m[2] ?? "",
		start: before.length - (m[2] ?? "").length - 1
	};
}
/** Replaces the `@query` span at `start..caret` with `@handle ` and returns the new text and caret. */
function insertMention(text, start, caret, handle) {
	const insert = `@${handle} `;
	return {
		text: text.slice(0, start) + insert + text.slice(caret),
		caret: start + insert.length
	};
}
/**
* Wraps `text[start..end]` in a format mark, or unwraps it when it is already wrapped. With an
* empty selection it inserts a pair of marks and puts the caret between them.
*/
function toggleMark(text, start, end, mark) {
	const d = FORMAT_MARKS[mark];
	if (start >= d.length && text.slice(start - d.length, start) === d && text.slice(end, end + d.length) === d) return {
		text: text.slice(0, start - d.length) + text.slice(start, end) + text.slice(end + d.length),
		start: start - d.length,
		end: end - d.length
	};
	return {
		text: text.slice(0, start) + d + text.slice(start, end) + d + text.slice(end),
		start: start + d.length,
		end: end + d.length
	};
}
/** Users whose handle or name starts with (or contains) `query`, prefix matches first, at most `limit`. */
function filterMentionCandidates(users, query, limit = 6) {
	const q = query.toLowerCase();
	const score = (u) => {
		const h = u.handle.toLowerCase();
		const n = u.name.toLowerCase();
		if (h.startsWith(q) || n.startsWith(q)) return 0;
		if (h.includes(q) || n.includes(q)) return 1;
		return -1;
	};
	return users.map((u) => ({
		u,
		s: score(u)
	})).filter((x) => x.s >= 0).toSorted((a, b) => a.s - b.s || a.u.name.localeCompare(b.u.name)).slice(0, limit).map((x) => x.u);
}
//#endregion
export { FORMAT_MARKS, filterMentionCandidates, insertMention, mentionQueryAt, mentionedUserIds, parseMarkup, toggleMark };
