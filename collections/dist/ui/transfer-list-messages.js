import { defineMessages } from "@kitora/i18n/core";
//#region src/ui/transfer-list-messages.ts
/** The English defaults. */
const TRANSFER_LIST_MESSAGES = /* @__PURE__ */ defineMessages("collections-transfer", {
	/** The available side's title (it names its listbox). */
	source: "Available",
	/** The chosen side's title. */
	target: "Chosen",
	/** The select-all checkbox of a side. */
	selectAll: "Select all {title}",
	/** A side's count: selected of the enabled rows shown, over the side's total. */
	count: "{selected}/{total}",
	/** A side's search box name. */
	search: "Search {title}",
	searchPlaceholder: "Search…",
	/** The move buttons, `{title}` = the side they move to. */
	moveSelected: "Move selected to {title}",
	moveAll: "Move all to {title}",
	/** The group of move buttons. */
	actions: "Move items",
	empty: "No items",
	noMatches: "No matches"
});
//#endregion
export { TRANSFER_LIST_MESSAGES };
