//#region src/ui/messages.ts
/** The built-in English texts. */
const DEFAULT_TOUR_MESSAGES = {
	next: "Next",
	back: "Back",
	done: "Done",
	skip: "Skip tour",
	close: "Close tour",
	gotIt: "Got it",
	progress: (current, total) => `${current} of ${total}`,
	checklistTitle: "Get started",
	checklistDone: "All done. Nice work.",
	dismiss: "Dismiss",
	whatsNew: "What's new",
	markAllRead: "Mark all read",
	nothingNew: "You're all caught up.",
	openHotspot: "Show tip",
	tourName: "Product tour",
	expandChecklist: "Expand checklist",
	collapseChecklist: "Collapse checklist",
	checklistProgress: "Checklist progress",
	optional: "optional",
	newBadge: "New",
	stepperLabel: "Progress"
};
/** The built-in texts with `partial`'s overrides on top. */
function resolveMessages(partial) {
	return partial ? {
		...DEFAULT_TOUR_MESSAGES,
		...partial
	} : DEFAULT_TOUR_MESSAGES;
}
//#endregion
export { DEFAULT_TOUR_MESSAGES, resolveMessages };
