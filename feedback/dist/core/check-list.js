//#region src/core/check-list.ts
/**
* Every built-in result a check can show: the four a check moves through (`running`, then `passed`, `failed` or
* `skipped`), then the two that are neither a pass nor a failure (`delegated`, `limited`).
*/
const CHECK_STATUSES = [
	"running",
	"passed",
	"failed",
	"skipped",
	"delegated",
	"limited"
];
/** The spoken (visually hidden) name of each result; the icon and its colour are never the only signal. */
const CHECK_STATUS_LABELS = {
	running: "Checking",
	passed: "Passed",
	failed: "Failed",
	skipped: "Not checked",
	delegated: "Checked elsewhere",
	limited: "Not allowed (optional)"
};
/** How each built-in result counts (see {@link CheckOutcome}). */
const CHECK_STATUS_OUTCOME = {
	running: "pending",
	passed: "pass",
	failed: "fail",
	skipped: "neutral",
	delegated: "neutral",
	limited: "neutral"
};
/**
* Counts results by how they count. An app status counts as `outcomes[status]` (default `neutral`), so a list whose
* other lines all passed still reads as passed when one is checked elsewhere or merely limited.
*/
function summarizeChecks(statuses, outcomes) {
	let passed = 0;
	let failed = 0;
	let pending = 0;
	let neutral = 0;
	for (const status of statuses) {
		const outcome = outcomes?.[status] ?? CHECK_STATUS_OUTCOME[status] ?? "neutral";
		if (outcome === "pass") passed++;
		else if (outcome === "fail") failed++;
		else if (outcome === "pending") pending++;
		else neutral++;
	}
	return {
		total: statuses.length,
		passed,
		failed,
		pending,
		neutral,
		verdict: failed > 0 ? "failed" : pending > 0 ? "running" : "passed"
	};
}
//#endregion
export { CHECK_STATUSES, CHECK_STATUS_LABELS, CHECK_STATUS_OUTCOME, summarizeChecks };
