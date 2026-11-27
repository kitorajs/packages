"use client";
import { unreadCount } from "../core/inbox.js";
import { useControllableState } from "./controllable.js";
import { useSyncExternalStore } from "react";
//#region src/react/inbox.ts
/** Subscribes to an inbox store. */
function useInbox(store) {
	return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}
/** The headless notification centre: the selected tab, the unread filter and the rows they show. */
function useInboxView({ store, tab: tabProp, defaultTab = null, onTabChange, unreadOnly: unreadProp, defaultUnreadOnly = false, onUnreadOnlyChange }) {
	const items = useInbox(store);
	const [tab, setTab] = useControllableState({
		value: tabProp,
		defaultValue: defaultTab,
		onChange: onTabChange
	});
	const [unreadOnly, setUnreadOnly] = useControllableState({
		value: unreadProp,
		defaultValue: defaultUnreadOnly,
		onChange: onUnreadOnlyChange
	});
	return {
		store,
		items,
		view: items.filter((x) => (tab === null || x.group === tab) && (!unreadOnly || !x.read)),
		unread: unreadCount(items, tab ?? void 0),
		tab,
		setTab,
		unreadOnly,
		setUnreadOnly
	};
}
//#endregion
export { useInbox, useInboxView };
