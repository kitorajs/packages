import { broadcastSyncChannel } from "../core/tab-sync.js";
import * as Y from "yjs";
import { Awareness, applyAwarenessUpdate, encodeAwarenessUpdate, removeAwarenessStates } from "y-protocols/awareness";
//#region src/collab/provider.ts
/** Wire message kinds. Canonical list. */
const Y_MESSAGE_KINDS = {
	sync1: "sync1",
	sync2: "sync2",
	update: "update",
	awareness: "awareness"
};
/** How long a joiner waits for a peer's `sync2` before treating itself as alone (ms). */
const SYNC_TIMEOUT_MS = 300;
/** Prefix of the BroadcastChannel names, so a collab room never collides with an app's own channel. */
const COLLAB_CHANNEL_PREFIX = "kitora-collab:";
const isRecord = (x) => typeof x === "object" && x !== null && !Array.isArray(x);
/** Type guard for what arrives: anything else (another app's message, a forged one) is ignored. */
function isYMessage(x) {
	if (!isRecord(x) || typeof x.from !== "string") return false;
	switch (x.kind) {
		case Y_MESSAGE_KINDS.sync1: return x.sv instanceof Uint8Array && typeof x.reply === "boolean";
		case Y_MESSAGE_KINDS.sync2: return x.update instanceof Uint8Array && typeof x.to === "string";
		case Y_MESSAGE_KINDS.update:
		case Y_MESSAGE_KINDS.awareness: return x.update instanceof Uint8Array;
		default: return false;
	}
}
let peerCounter = 0;
/** A per-provider id (`crypto.randomUUID` where available). */
function newPeerId() {
	peerCounter++;
	return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `peer-${Date.now()}-${peerCounter}-${Math.random()}`;
}
/** Connect `doc` (and its presence) to every peer on the transport. */
function createYProvider(doc, opts = {}) {
	const ownsAwareness = !opts.awareness;
	const awareness = opts.awareness ?? new Awareness(doc);
	const transport = opts.transport ?? (opts.room ? broadcastSyncChannel("kitora-collab:" + opts.room) : null);
	const me = newPeerId();
	const REMOTE = { provider: me };
	let markSynced = () => {};
	const whenSynced = new Promise((resolve) => {
		markSynced = resolve;
	});
	if (!transport) {
		markSynced();
		return {
			doc,
			awareness,
			connected: false,
			whenSynced,
			destroy: () => {
				if (ownsAwareness) awareness.destroy();
			}
		};
	}
	const send = (msg) => transport.send(msg);
	const sendAwareness = (clients) => send({
		kind: Y_MESSAGE_KINDS.awareness,
		from: me,
		update: encodeAwarenessUpdate(awareness, clients)
	});
	transport.listen((data) => {
		if (!isYMessage(data) || data.from === me) return;
		switch (data.kind) {
			case Y_MESSAGE_KINDS.sync1:
				send({
					kind: Y_MESSAGE_KINDS.sync2,
					from: me,
					to: data.from,
					update: Y.encodeStateAsUpdate(doc, data.sv)
				});
				if (data.reply) {
					send({
						kind: Y_MESSAGE_KINDS.sync1,
						from: me,
						sv: Y.encodeStateVector(doc),
						reply: false
					});
					if (awareness.getLocalState() !== null) sendAwareness([doc.clientID]);
				}
				return;
			case Y_MESSAGE_KINDS.sync2:
				if (data.to !== me) return;
				Y.applyUpdate(doc, data.update, REMOTE);
				markSynced();
				return;
			case Y_MESSAGE_KINDS.update:
				Y.applyUpdate(doc, data.update, REMOTE);
				return;
			case Y_MESSAGE_KINDS.awareness:
				applyAwarenessUpdate(awareness, data.update, REMOTE);
				return;
		}
	});
	const onDocUpdate = (update, origin) => {
		if (origin !== REMOTE) send({
			kind: Y_MESSAGE_KINDS.update,
			from: me,
			update
		});
	};
	const onAwareness = (changes, origin) => {
		if (origin === REMOTE) return;
		sendAwareness([
			...changes.added,
			...changes.updated,
			...changes.removed
		]);
	};
	doc.on("update", onDocUpdate);
	awareness.on("update", onAwareness);
	const leave = () => removeAwarenessStates(awareness, [doc.clientID], "leave");
	if (typeof window !== "undefined") window.addEventListener("pagehide", leave);
	send({
		kind: Y_MESSAGE_KINDS.sync1,
		from: me,
		sv: Y.encodeStateVector(doc),
		reply: true
	});
	if (awareness.getLocalState() !== null) sendAwareness([doc.clientID]);
	const timer = setTimeout(markSynced, opts.syncTimeoutMs ?? 300);
	let destroyed = false;
	return {
		doc,
		awareness,
		connected: true,
		whenSynced,
		destroy() {
			if (destroyed) return;
			destroyed = true;
			clearTimeout(timer);
			if (typeof window !== "undefined") window.removeEventListener("pagehide", leave);
			leave();
			doc.off("update", onDocUpdate);
			awareness.off("update", onAwareness);
			transport.close();
			if (ownsAwareness) awareness.destroy();
		}
	};
}
//#endregion
export { COLLAB_CHANNEL_PREFIX, SYNC_TIMEOUT_MS, Y_MESSAGE_KINDS, createYProvider, isYMessage };
