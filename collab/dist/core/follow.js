//#region src/core/follow.ts
/** Follow outcomes. Canonical list. */
const FOLLOW_ACTIONS = {
	apply: "apply",
	wait: "wait",
	stop: "stop"
};
/** Decide follow for `surface` while following `clientId`. Following yourself, or a client that left, stops. */
function decideFollow(peers, clientId, surface) {
	const leader = peers.find((p) => p.clientId === clientId);
	if (!leader || leader.self) return { action: FOLLOW_ACTIONS.stop };
	const viewport = leader.viewport;
	if (!viewport || viewport.surface !== surface) return {
		action: FOLLOW_ACTIONS.wait,
		leader
	};
	return {
		action: FOLLOW_ACTIONS.apply,
		leader,
		viewport
	};
}
/** True when two viewports are the same within half a pixel and 0.1% zoom (no re-apply loops). */
function sameViewport(a, b) {
	if (a === b) return true;
	if (!a || !b) return false;
	return a.surface === b.surface && Math.abs(a.x - b.x) < .5 && Math.abs(a.y - b.y) < .5 && Math.abs(a.zoom - b.zoom) < .001;
}
//#endregion
export { FOLLOW_ACTIONS, decideFollow, sameViewport };
