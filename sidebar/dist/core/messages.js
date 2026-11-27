import { DEFAULT_BADGE_MESSAGES } from "./badge.js";
//#region src/core/messages.ts
/** The English defaults that `resolveMessages` merges a partial over. */
const DEFAULT_SIDEBAR_MESSAGES = {
	sidebar: "Sidebar",
	toggle: "Toggle sidebar",
	search: "Search",
	clearSearch: "Clear search",
	noResults: (q) => `No matches for “${q}”`,
	showMore: (n) => `Show ${n} more`,
	showLess: "Show less",
	loading: "Loading",
	retry: "Retry",
	loadFailed: "Could not load this section",
	rename: "Rename",
	moreActions: (label) => `More actions for ${label}`,
	actionsFor: (label) => `Actions for ${label}`,
	newIn: (label) => `New in ${label}`,
	customise: "Customise sidebar",
	sections: "Sections",
	workspaces: "Workspaces",
	switchWorkspace: (name) => `Workspace: ${name}. Switch workspace`,
	account: (name) => `Account: ${name}`,
	collapsed: "Sidebar collapsed",
	expanded: "Sidebar expanded",
	moved: (label, position, of) => `${label} moved to position ${position} of ${of}`,
	renamed: (from, to) => `${from} renamed to ${to}`,
	sectionHidden: (label) => `${label} hidden`,
	sectionShown: (label) => `${label} shown`,
	badge: DEFAULT_BADGE_MESSAGES
};
/** The defaults with `partial` on top (the badge messages merge one level deeper). */
function resolveMessages(partial) {
	if (!partial) return DEFAULT_SIDEBAR_MESSAGES;
	return {
		...DEFAULT_SIDEBAR_MESSAGES,
		...partial,
		badge: {
			...DEFAULT_SIDEBAR_MESSAGES.badge,
			...partial.badge
		}
	};
}
//#endregion
export { DEFAULT_SIDEBAR_MESSAGES, resolveMessages };
