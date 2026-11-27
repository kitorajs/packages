import { isSafePath } from "../core/path.js";
//#region src/collab/presence.ts
/** Keys of the awareness state this module owns. Canonical list. */
const PRESENCE_KEYS = {
	user: "user",
	focus: "focus"
};
/** Colour used when a peer publishes something that is not a hex colour. */
const FALLBACK_COLOR = "#64748b";
/** Longest display name kept (a peer could publish a novel). */
const MAX_NAME_LENGTH = 40;
const HEX_COLOR = /^#[0-9a-f]{3,8}$/i;
const isRecord = (x) => typeof x === "object" && x !== null && !Array.isArray(x);
/** A safe colour for CSS: the hex literal itself, else the fallback. */
function safeColor(x) {
	return typeof x === "string" && HEX_COLOR.test(x) ? x : FALLBACK_COLOR;
}
/** Parse one awareness state; null when it carries no usable user. */
function parsePeer(clientId, state, selfId) {
	if (!isRecord(state)) return null;
	const user = state[PRESENCE_KEYS.user];
	if (!isRecord(user) || typeof user.name !== "string" || user.name.trim() === "") return null;
	const focus = state[PRESENCE_KEYS.focus];
	return {
		clientId,
		user: {
			name: user.name.slice(0, 40),
			color: safeColor(user.color)
		},
		focus: typeof focus === "string" && focus !== "" && isSafePath(focus) ? focus : null,
		self: clientId === selfId
	};
}
/** Every client with a user in `awareness`, self first then by client id (stable order for avatars). */
function readPeers(awareness) {
	const peers = [];
	for (const [id, state] of awareness.getStates()) {
		const peer = parsePeer(id, state, awareness.clientID);
		if (peer) peers.push(peer);
	}
	return peers.toSorted((a, b) => a.self === b.self ? a.clientId - b.clientId : a.self ? -1 : 1);
}
/**
* Publish `user` and track the focused field from the store's focus / blur
* events. Returns the unbind, which clears this client's focus (the provider's
* `destroy` removes the whole presence).
*/
function bindPresence(store, awareness, user) {
	awareness.setLocalStateField(PRESENCE_KEYS.user, user);
	awareness.setLocalStateField(PRESENCE_KEYS.focus, null);
	let focused = null;
	const off = store.onEvent((e) => {
		if (e.type === "focus") {
			focused = e.path;
			awareness.setLocalStateField(PRESENCE_KEYS.focus, e.path);
		} else if (e.type === "blur" && focused === e.path) {
			focused = null;
			awareness.setLocalStateField(PRESENCE_KEYS.focus, null);
		}
	});
	return () => {
		off();
		if (awareness.getLocalState() !== null) awareness.setLocalStateField(PRESENCE_KEYS.focus, null);
	};
}
//#endregion
export { FALLBACK_COLOR, MAX_NAME_LENGTH, PRESENCE_KEYS, bindPresence, parsePeer, readPeers, safeColor };
