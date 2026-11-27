//#region src/core/reactions.ts
/**
* Adds `userId` to `emoji` or removes them if already there; an emoji nobody holds any more is
* dropped so the bar never shows a "0". Insertion order of emoji is kept (first reaction first).
*/
function toggleReaction(reactions, emoji, userId) {
	const current = reactions ?? {};
	const users = current[emoji] ?? [];
	const nextUsers = users.includes(userId) ? users.filter((u) => u !== userId) : [...users, userId];
	const next = { ...current };
	if (nextUsers.length > 0) next[emoji] = nextUsers;
	else delete next[emoji];
	return next;
}
/**
* The users (other than the author) whose read position in the channel is at or after `message`.
* `ordered` is the channel's messages oldest first; reads pointing at unknown ids are ignored.
*/
function seenBy(message, ordered, reads) {
	const index = new Map(ordered.map((m, i) => [m.id, i]));
	const at = index.get(message.id);
	if (at === void 0) return [];
	return reads.filter((r) => r.channelId === message.channelId && r.userId !== message.authorId && (index.get(r.messageId) ?? -1) >= at).map((r) => r.userId);
}
/**
* For each reader, the newest message they have seen: the list draws a reader's avatar under
* that one message only (the iMessage / Messenger style), never repeated on older rows.
*/
function lastSeenByMessage(ordered, reads, selfId) {
	const byId = new Map(ordered.map((m) => [m.id, m]));
	const out = /* @__PURE__ */ new Map();
	for (const r of reads) {
		if (r.userId === selfId || byId.get(r.messageId)?.authorId === r.userId || !byId.has(r.messageId)) continue;
		const list = out.get(r.messageId) ?? [];
		list.push(r.userId);
		out.set(r.messageId, list);
	}
	return out;
}
/** Unread count for `userId` in a channel: top-level messages by others after their read position. */
function unreadCount(ordered, reads, userId) {
	const read = reads.find((r) => r.userId === userId);
	const from = read ? ordered.findIndex((m) => m.id === read.messageId) + 1 : 0;
	return ordered.slice(from).filter((m) => m.authorId !== userId && m.parentId === void 0 && m.deletedAt === void 0).length;
}
//#endregion
export { lastSeenByMessage, seenBy, toggleReaction, unreadCount };
