//#region src/core/presence.ts
/** The states of an enter and exit animation, in the order of the cycle above. */
const PRESENCE_STATES = [
	"closed",
	"starting",
	"open",
	"ending"
];
/** The events that move a part through `PRESENCE_STATES`. */
const PRESENCE_EVENTS = [
	"show",
	"entered",
	"hide",
	"exited"
];
/** The state a part is born in: already open when it mounts open (no enter animation on first render, like Base UI), else closed. */
function initialPresence(open) {
	return open ? "open" : "closed";
}
/** One transition. An event that means nothing in `state` leaves it unchanged. */
function presenceReduce(state, event) {
	switch (state) {
		case "closed": return event === "show" ? "starting" : state;
		case "starting":
			if (event === "entered") return "open";
			return event === "hide" ? "ending" : state;
		case "open": return event === "hide" ? "ending" : state;
		case "ending":
			if (event === "exited") return "closed";
			return event === "show" ? "open" : state;
	}
}
/** The element stays in the tree in every state but `closed`. */
function isMounted(state) {
	return state !== "closed";
}
/** The state a part should move toward for `open`, as the event that gets it there, or null when it is already there. */
function presenceEventFor(state, open) {
	if (open) return state === "closed" || state === "ending" ? "show" : null;
	return state === "starting" || state === "open" ? "hide" : null;
}
/** The transition-status data attributes for `state`: `""` when set, absent otherwise. */
function presenceAttributes(state) {
	if (state === "starting") return { "data-starting-style": "" };
	if (state === "ending") return { "data-ending-style": "" };
	return {};
}
//#endregion
export { PRESENCE_EVENTS, PRESENCE_STATES, initialPresence, isMounted, presenceAttributes, presenceEventFor, presenceReduce };
