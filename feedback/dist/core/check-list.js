//#region src/core/check-list.ts
/** Every result a check can show, in the order a check moves through them. */
const CHECK_STATUSES = [
	"running",
	"passed",
	"failed",
	"skipped"
];
/** The spoken (visually hidden) name of each result; the icon and its colour are never the only signal. */
const CHECK_STATUS_LABELS = {
	running: "Checking",
	passed: "Passed",
	failed: "Failed",
	skipped: "Not checked"
};
//#endregion
export { CHECK_STATUSES, CHECK_STATUS_LABELS };
