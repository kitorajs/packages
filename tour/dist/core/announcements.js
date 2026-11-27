//#region src/core/announcements.ts
/** Newest first; ties keep their input order. */
function sortAnnouncements(items) {
	return items.toSorted((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
}
/** The announcements dated on or after `since` (all when null), newest first. */
function visibleAnnouncements(items, since = null) {
	return sortAnnouncements(since === null ? items : items.filter((a) => a.date >= since));
}
/** The visible announcements this user has not seen. */
function unseenAnnouncements(items, seen, since = null) {
	return visibleAnnouncements(items, since).filter((a) => !seen.includes(a.id));
}
//#endregion
export { sortAnnouncements, unseenAnnouncements, visibleAnnouncements };
