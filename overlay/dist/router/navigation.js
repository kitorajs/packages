//#region src/router/navigation.ts
/** The router's history actions (TanStack's `HistoryAction`, restated so this file imports no router). */
const NAVIGATION_ACTIONS = [
	"PUSH",
	"REPLACE",
	"BACK",
	"FORWARD",
	"GO"
];
function isActive(entry) {
	return entry !== null && (entry.status === "opening" || entry.status === "open");
}
/**
* True = block the navigation. Order:
* 1. Back with a target (a sentinel entry, or the route overlay the URL loses):
*    Back belongs to the entry in FRONT (`POLICY_REASONS` act on the top only),
*    so when something is stacked above the target the front entry is asked
*    with `back` and the history stays put; otherwise the target closes with
*    `back` and its guards may veto.
* 2. Everything else the navigation removes closes with `route`, top first,
*    each through its guards; the first refusal blocks.
*/
async function navigationBlocked(stack, intent, rules) {
	const backTarget = intent.action === "BACK" ? intent.sentinel ?? intent.leaving[0] ?? null : null;
	if (backTarget && isActive(stack.get(backTarget))) {
		const front = stack.top((e) => isActive(e));
		if (front && front.id !== backTarget) {
			await stack.dismissTop("back");
			return true;
		}
		if (!await stack.requestClose(backTarget, "back")) return true;
	}
	const targets = intent.pathChanged && rules.closeOnNavigate ? stack.entries().filter((e) => e.parentId === null && isActive(e)).map((e) => e.id).toReversed() : intent.leaving;
	for (const id of targets) {
		if (!isActive(stack.get(id))) continue;
		if (!await stack.requestClose(id, "route")) return true;
	}
	return false;
}
/** True while any active entry reports dirty: the page should ask before unloading. */
function anyDirty(stack) {
	return stack.entries().some((e) => isActive(e) && stack.isDirty(e.id));
}
//#endregion
export { NAVIGATION_ACTIONS, anyDirty, navigationBlocked };
