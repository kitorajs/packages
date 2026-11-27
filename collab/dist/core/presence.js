import { PRESENCE_STATUSES, comparePeers, parsePeer } from "./model.js";
import { systemClock } from "./adapter.js";
//#region src/core/presence.ts
/** No input for this long → idle (ms). */
const IDLE_AFTER_MS = 6e4;
/** No input for this long → away (ms). */
const AWAY_AFTER_MS = 3e5;
/** How often the store re-checks its own status (ms). */
const STATUS_CHECK_MS = 1e3;
/** The status a client should publish, from its last input and visibility. Pure: the decision the tests pin. */
function statusAt(lastActive, now, hidden, policy) {
	if (hidden) return PRESENCE_STATUSES.away;
	const quiet = now - lastActive;
	if (quiet >= policy.awayAfterMs) return PRESENCE_STATUSES.away;
	if (quiet >= policy.idleAfterMs) return PRESENCE_STATUSES.idle;
	return PRESENCE_STATUSES.active;
}
/** Create a presence store over `adapter`. */
function createPresence(opts) {
	const { adapter, parseCustom } = opts;
	const clock = opts.clock ?? systemClock;
	const policy = {
		idleAfterMs: opts.idleAfterMs ?? 6e4,
		awayAfterMs: opts.awayAfterMs ?? 3e5
	};
	let hidden = false;
	let local = {
		user: opts.user,
		status: PRESENCE_STATUSES.active,
		lastActive: clock.now(),
		cursor: null,
		selection: null,
		viewport: null,
		custom: null
	};
	let peers = [];
	const listeners = /* @__PURE__ */ new Set();
	let left = false;
	const publish = () => {
		if (!left) adapter.setLocalState({ ...local });
	};
	const recompute = () => {
		const next = [];
		for (const [id, raw] of adapter.getStates()) {
			const peer = parsePeer(id, raw, adapter.clientId, parseCustom);
			if (peer) next.push(peer);
		}
		peers = next.toSorted(comparePeers);
		for (const l of listeners) l();
	};
	const off = adapter.subscribe(recompute);
	const refreshStatus = () => {
		const status = statusAt(local.lastActive, clock.now(), hidden, policy);
		if (status === local.status) return false;
		local = {
			...local,
			status
		};
		return true;
	};
	const stopCheck = clock.every(() => {
		if (refreshStatus()) publish();
	}, STATUS_CHECK_MS);
	publish();
	return {
		clientId: adapter.clientId,
		getPeers: () => peers,
		getLocal: () => local,
		subscribe(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		update(patch) {
			local = {
				...local,
				...patch,
				lastActive: clock.now()
			};
			refreshStatus();
			publish();
		},
		markActive() {
			const now = clock.now();
			const stale = now - local.lastActive > policy.idleAfterMs / 4;
			local = {
				...local,
				lastActive: now
			};
			if (refreshStatus() || stale) publish();
		},
		setHidden(next) {
			hidden = next;
			if (!next) local = {
				...local,
				lastActive: clock.now()
			};
			if (refreshStatus()) publish();
		},
		leave() {
			left = true;
			adapter.setLocalState(null);
		},
		rejoin() {
			left = false;
			local = {
				...local,
				lastActive: clock.now()
			};
			refreshStatus();
			publish();
		},
		destroy() {
			stopCheck();
			off();
			adapter.setLocalState(null);
			adapter.destroy();
			listeners.clear();
		}
	};
}
//#endregion
export { AWAY_AFTER_MS, IDLE_AFTER_MS, STATUS_CHECK_MS, createPresence, statusAt };
