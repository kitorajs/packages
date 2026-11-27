import { defineMessages } from "@kitora/i18n/core";
//#region src/ui/combobox-messages.ts
/** The English defaults; `{label}` and `{query}` are filled when rendered. */
const COMBOBOX_MESSAGES = /* @__PURE__ */ defineMessages("collections-combobox", {
	placeholder: "Search…",
	searching: "Searching…",
	loadFailed: "Could not load",
	retry: "Retry",
	empty: "No matches",
	showOptions: "Show options",
	hideOptions: "Close options",
	clear: "Clear {label}",
	create: "Create “{query}”"
});
//#endregion
export { COMBOBOX_MESSAGES };
