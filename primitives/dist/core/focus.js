//#region src/core/focus.ts
/**
* The Tab wrap rule: Tab on the last stop goes to the first, Shift+Tab on the first goes to the last, and
* focus that sits on a non-stop (the container after an open) enters at the first stop going forward and
* at the last going back. An empty trap keeps focus on its container. Every other press is the browser's.
*/
function tabMove({ count, index, backwards }) {
	if (count === 0) return "container";
	if (index === -1) return backwards ? "last" : "first";
	if (!backwards && index === count - 1) return "first";
	if (backwards && index === 0) return "last";
	return "native";
}
/** The first target that is available now, or null. The shared half of every "walk to where focus should go" list. */
function firstAvailableTarget(candidates) {
	for (const candidate of candidates) if (candidate?.isAvailable()) return candidate;
	return null;
}
//#endregion
export { firstAvailableTarget, tabMove };
