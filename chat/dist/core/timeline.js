import { isoDateAt, zonedWallTimeToInstant } from "@kitora/pickers/core";
//#region src/core/timeline.ts
/** Two messages by one author further apart than this start a new group (Slack uses ~5 min). */
const GROUP_WINDOW_MS = 3e5;
/** Midnight of the day holding `ms`, in `timeZone` (the system's local midnight when omitted). */
function startOfDay(ms, timeZone) {
	if (timeZone !== void 0) return zonedWallTimeToInstant(isoDateAt(ms, timeZone), 0, 0, timeZone).getTime();
	const d = new Date(ms);
	d.setHours(0, 0, 0, 0);
	return d.getTime();
}
/**
* Builds the drawable timeline. Messages are sorted by time first (adapters may deliver out of
* order). A group breaks on a new day, a different author, a gap over the window, or a message
* that follows a deleted one, so a tombstone never hides under someone's name.
*/
function buildTimeline(messages, options = {}) {
	const windowMs = options.groupWindowMs ?? 3e5;
	const sorted = messages.filter((m) => options.includeReplies || m.parentId === void 0).toSorted((a, b) => a.createdAt - b.createdAt);
	const out = [];
	let day = NaN;
	let group = null;
	let groupAuthor = "";
	for (const m of sorted) {
		const d = startOfDay(m.createdAt, options.timeZone);
		if (d !== day) {
			day = d;
			out.push({
				kind: "day",
				key: `day-${d}`,
				dayStart: d
			});
			group = null;
		}
		const prev = group?.at(-1);
		if (group !== null && prev !== void 0 && groupAuthor === m.authorId && m.createdAt - prev.createdAt <= windowMs && prev.deletedAt === void 0 && m.deletedAt === void 0 && group) group.push(m);
		else {
			group = [m];
			groupAuthor = m.authorId;
			out.push({
				kind: "group",
				key: `group-${m.id}`,
				authorId: m.authorId,
				messages: group
			});
		}
	}
	return out;
}
/** "Today", "Yesterday", a weekday within the last week, else a full date; days in `timeZone` (the system's when omitted). */
function dayLabel(dayStart, now = Date.now(), locale, timeZone) {
	const today = startOfDay(now, timeZone);
	const diffDays = Math.round((today - dayStart) / 864e5);
	if (diffDays === 0) return "Today";
	if (diffDays === 1) return "Yesterday";
	if (diffDays > 1 && diffDays < 7) return new Date(dayStart).toLocaleDateString(locale, {
		weekday: "long",
		timeZone
	});
	const yearOf = (ms) => timeZone === void 0 ? new Date(ms).getFullYear() : Number(isoDateAt(ms, timeZone).slice(0, 4));
	return new Date(dayStart).toLocaleDateString(locale, {
		weekday: "long",
		month: "long",
		day: "numeric",
		year: yearOf(dayStart) === yearOf(now) ? void 0 : "numeric",
		timeZone
	});
}
/** Clock time for a message row ("14:05" or "2:05 PM" by locale), in `timeZone` (the system's when omitted). */
function timeLabel(ms, locale, timeZone) {
	return new Date(ms).toLocaleTimeString(locale, {
		hour: "numeric",
		minute: "2-digit",
		timeZone
	});
}
/** "just now", "5m", "3h", "2d", else a short date (in `timeZone`): the activity feed and comment headers use it. */
function relativeTime(ms, now = Date.now(), locale, timeZone) {
	const s = Math.max(0, Math.round((now - ms) / 1e3));
	if (s < 45) return "just now";
	if (s < 3600) return `${Math.round(s / 60)}m ago`;
	if (s < 86400) return `${Math.round(s / 3600)}h ago`;
	if (s < 604800) return `${Math.round(s / 86400)}d ago`;
	return new Date(ms).toLocaleDateString(locale, {
		month: "short",
		day: "numeric",
		timeZone
	});
}
/** Replies to `rootId`, oldest first, and the summary the root row shows ("3 replies · last 2m"). */
function threadOf(messages, rootId) {
	const replies = messages.filter((m) => m.parentId === rootId).toSorted((a, b) => a.createdAt - b.createdAt);
	return {
		replies,
		participantIds: [...new Set(replies.map((r) => r.authorId))],
		lastAt: replies.at(-1)?.createdAt
	};
}
//#endregion
export { GROUP_WINDOW_MS, buildTimeline, dayLabel, relativeTime, startOfDay, threadOf, timeLabel };
