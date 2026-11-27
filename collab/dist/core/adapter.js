import { isRecord } from "./model.js";
import { newClientId } from "./transport.js";
//#region src/core/adapter.ts
/** The real clock. */
const systemClock = {
	now: () => Date.now(),
	every: (fn, ms) => {
		const handle = setInterval(fn, ms);
		return () => clearInterval(handle);
	}
};
/** Wire message kinds of {@link channelPresence}. Canonical list. */
const PRESENCE_MESSAGE_KINDS = {
	state: "state",
	leave: "leave",
	query: "query"
};
/** Marker on every message so a shared channel can carry other traffic too. */
const PRESENCE_NAMESPACE = "kitora-collab/presence";
/** Re-send our state this often so late joiners and timeouts work (ms). */
const HEARTBEAT_MS = 5e3;
/** Drop a client not heard from for this long (ms): a crashed tab never says goodbye. */
const PEER_TIMEOUT_MS = 15e3;
function asMessage(x) {
	if (!isRecord(x) || x.ns !== "kitora-collab/presence" || typeof x.from !== "string" || x.from === "") return null;
	if (x.kind === PRESENCE_MESSAGE_KINDS.state) return {
		ns: PRESENCE_NAMESPACE,
		kind: PRESENCE_MESSAGE_KINDS.state,
		from: x.from,
		state: x.state
	};
	if (x.kind === PRESENCE_MESSAGE_KINDS.leave || x.kind === PRESENCE_MESSAGE_KINDS.query) return {
		ns: PRESENCE_NAMESPACE,
		kind: x.kind,
		from: x.from
	};
	return null;
}
/** Presence over any {@link CollabTransport}: full-state messages, a heartbeat, and a timeout for clients that vanish. */
function channelPresence(opts) {
	const { transport } = opts;
	const clock = opts.clock ?? systemClock;
	const clientId = opts.clientId ?? newClientId();
	const timeoutMs = opts.timeoutMs ?? 15e3;
	const states = /* @__PURE__ */ new Map();
	const seenAt = /* @__PURE__ */ new Map();
	const listeners = /* @__PURE__ */ new Set();
	let local = null;
	let destroyed = false;
	const emit = () => {
		for (const l of listeners) l();
	};
	const sendState = () => {
		if (local) transport.send({
			ns: PRESENCE_NAMESPACE,
			kind: PRESENCE_MESSAGE_KINDS.state,
			from: clientId,
			state: local
		});
	};
	const off = transport.subscribe((data) => {
		const msg = asMessage(data);
		if (!msg || msg.from === clientId) return;
		if (msg.kind === PRESENCE_MESSAGE_KINDS.state) {
			states.set(msg.from, msg.state);
			seenAt.set(msg.from, clock.now());
			emit();
		} else if (msg.kind === PRESENCE_MESSAGE_KINDS.query) sendState();
		else {
			seenAt.delete(msg.from);
			if (states.delete(msg.from)) emit();
		}
	});
	const stopHeartbeat = clock.every(() => {
		sendState();
		const cutoff = clock.now() - timeoutMs;
		let changed = false;
		for (const [id, at] of seenAt) if (at < cutoff) {
			seenAt.delete(id);
			changed = states.delete(id) || changed;
		}
		if (changed) emit();
	}, opts.heartbeatMs ?? 5e3);
	transport.send({
		ns: PRESENCE_NAMESPACE,
		kind: PRESENCE_MESSAGE_KINDS.query,
		from: clientId
	});
	return {
		clientId,
		setLocalState(state) {
			if (destroyed) return;
			local = state;
			if (state) {
				states.set(clientId, state);
				sendState();
			} else {
				states.delete(clientId);
				transport.send({
					ns: PRESENCE_NAMESPACE,
					kind: PRESENCE_MESSAGE_KINDS.leave,
					from: clientId
				});
			}
			emit();
		},
		getStates: () => states,
		subscribe(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		destroy() {
			if (destroyed) return;
			destroyed = true;
			stopHeartbeat();
			transport.send({
				ns: PRESENCE_NAMESPACE,
				kind: PRESENCE_MESSAGE_KINDS.leave,
				from: clientId
			});
			off();
			listeners.clear();
			if (!opts.keepTransport) transport.close();
		}
	};
}
//#endregion
export { HEARTBEAT_MS, PEER_TIMEOUT_MS, PRESENCE_MESSAGE_KINDS, PRESENCE_NAMESPACE, channelPresence, systemClock };
