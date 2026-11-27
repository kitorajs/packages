"use client";
import { unseenAnnouncements, visibleAnnouncements } from "../core/announcements.js";
import { useSeenSet } from "./seen.js";
import { useMemo } from "react";
//#region src/react/announcements.ts
/** The "What's new" feed with a persisted seen list, newest first; unseen counts stay 0 until storage has been read. */
function useAnnouncements({ items, id = "whats-new", since = null, storage, seen: seenIds, onSeenChange }) {
	const seen = useSeenSet(id, storage, {
		seen: seenIds,
		onSeenChange
	});
	const visible = useMemo(() => visibleAnnouncements(items, since), [items, since]);
	const unseen = useMemo(() => unseenAnnouncements(items, seen.seen, since), [
		items,
		seen.seen,
		since
	]);
	return {
		items: visible,
		unseen,
		unseenCount: seen.ready ? unseen.length : 0,
		ready: seen.ready,
		isSeen: (itemId) => !seen.ready || seen.isSeen(itemId),
		markSeen: seen.markSeen,
		markAllSeen: () => seen.markAllSeen(visible.map((a) => a.id)),
		reset: seen.reset
	};
}
//#endregion
export { useAnnouncements };
