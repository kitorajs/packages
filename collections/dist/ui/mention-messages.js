import { defineMessages } from "@kitora/i18n/core";
//#region src/ui/mention-messages.ts
/** The English defaults. */
const MENTION_MESSAGES = /* @__PURE__ */ defineMessages("collections-mention", {
	/** The popup listbox's name when the trigger has no `label`. */
	suggestions: "Suggestions",
	loading: "Searching…",
	loadFailed: "Could not load",
	retry: "Retry",
	empty: "No matches"
});
//#endregion
export { MENTION_MESSAGES };
