import { getIn, isSafePath, normalizePath, parsePath, setIn } from "./path.js";
//#region src/core/tab-sync.ts
/** Wire message kinds. `patch` = one field; `state` = the whole value tree (batch, undo, catch-up); `hello` = a tab joined. */
const TAB_SYNC_MESSAGE_KINDS = {
	patch: "patch",
	state: "state",
	hello: "hello"
};
/** Prefix of the BroadcastChannel and Web Lock names, so a form's sync never collides with the app's own channels. */
const TAB_SYNC_PREFIX = "kitora-form:";
const isRecord = (x) => typeof x === "object" && x !== null && !Array.isArray(x);
/** Type guard for what arrives on the channel: anything else (another app's message, a forged one) is ignored. */
function isTabSyncMessage(x) {
	if (!isRecord(x) || typeof x.from !== "string") return false;
	if (x.kind === TAB_SYNC_MESSAGE_KINDS.patch) return typeof x.path === "string" && "value" in x && isSafePath(x.path);
	if (x.kind === TAB_SYNC_MESSAGE_KINDS.state) return "values" in x && (x.to === void 0 || typeof x.to === "string");
	return x.kind === TAB_SYNC_MESSAGE_KINDS.hello;
}
/**
* Copy back into `incoming` every value present in `full` but missing from
* `omitted` (the receiver's sensitive fields, which a snapshot never carries),
* so a whole-tree update from another tab cannot erase them.
*/
function keepOmitted(incoming, full, omitted, prefix = "") {
	let out = incoming;
	if (typeof full !== "object" || full === null) return out;
	for (const [k, v] of Object.entries(full)) {
		const path = prefix ? `${prefix}.${k}` : k;
		const om = typeof omitted === "object" && omitted !== null ? Reflect.get(omitted, k) : void 0;
		if (om === void 0 && v !== void 0) out = setIn(out, path, v);
		else if (typeof v === "object" && v !== null) out = keepOmitted(out, v, om, path);
	}
	return out;
}
/** A path, or any ancestor of it, is flagged sensitive. */
function isSensitive(store, path) {
	const segs = parsePath(path);
	for (let i = 1; i <= segs.length; i++) if (store.getSensitivity(segs.slice(0, i).join(".")) !== void 0) return true;
	return false;
}
let tabCounter = 0;
/** A per-connection id, unique enough across tabs (`crypto.randomUUID` where available). */
function newTabId() {
	tabCounter++;
	return typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `tab-${Date.now()}-${tabCounter}-${Math.random()}`;
}
/** {@link SyncChannel} over a real BroadcastChannel (same-origin tabs, windows and iframes). */
var BroadcastSyncChannel = class {
	#bc;
	#handler = null;
	constructor(name) {
		this.#bc = new BroadcastChannel(name);
		this.#bc.addEventListener("message", (e) => this.#handler?.(e.data));
	}
	send(data) {
		this.#bc.postMessage(data);
	}
	listen(handler) {
		this.#handler = handler;
	}
	close() {
		this.#bc.close();
	}
};
/** A {@link SyncChannel} over a BroadcastChannel named `name`, or null where BroadcastChannel does not exist (SSR, old browsers). Shared by tab sync and the collab provider. */
function broadcastSyncChannel(name) {
	return typeof BroadcastChannel === "undefined" ? null : new BroadcastSyncChannel(name);
}
function defaultChannel() {
	if (typeof BroadcastChannel === "undefined") return void 0;
	return (name) => new BroadcastSyncChannel(name);
}
function defaultLocks() {
	if (typeof navigator === "undefined" || !("locks" in navigator) || !navigator.locks) return null;
	const locks = navigator.locks;
	return { request: (name, cb) => locks.request(name, cb).then(() => void 0) };
}
/**
* Connect one form store to the other tabs of the same document. React apps
* call {@link useTabSync} (it connects in an effect and disconnects on
* unmount); elsewhere use the {@link tabSync} plugin or call this directly.
*/
function connectTabSync(store, opts) {
	const id = newTabId();
	const makeChannel = opts.channel ?? defaultChannel();
	const locks = opts.locks === void 0 ? defaultLocks() : opts.locks;
	const channel = makeChannel?.(`${TAB_SYNC_PREFIX}${opts.name}`);
	let leader = !locks;
	let closed = false;
	let releaseLock;
	const setLeader = (next) => {
		if (leader === next) return;
		leader = next;
		opts.onLeaderChange?.(next);
	};
	if (locks && channel) locks.request(`${TAB_SYNC_PREFIX}${opts.name}`, () => {
		if (closed) return Promise.resolve();
		setLeader(true);
		return new Promise((resolve) => {
			releaseLock = resolve;
		});
	});
	else if (!channel) leader = true;
	const post = (msg) => channel?.send(msg);
	/** The value tree another tab may see: sensitive fields left out. */
	const shareable = () => store.getValues({ omitSensitive: true });
	const applyTree = (incoming, keepDirty) => {
		const next = keepOmitted(incoming, store.getValues(), shareable());
		store.applyExternal(next, {
			origin: "external",
			keepDirty
		});
	};
	const off = channel ? store.onEvent((e) => {
		if (e.type !== "change" || e.origin === "external") return;
		if (e.path === void 0 || e.path === "") {
			post({
				kind: TAB_SYNC_MESSAGE_KINDS.state,
				from: id,
				values: shareable()
			});
			return;
		}
		const path = normalizePath(e.path);
		if (isSensitive(store, path)) return;
		post({
			kind: TAB_SYNC_MESSAGE_KINDS.patch,
			from: id,
			path,
			value: getIn(shareable(), path)
		});
	}) : void 0;
	if (channel) channel.listen((msg) => {
		if (closed || !isTabSyncMessage(msg) || msg.from === id) return;
		switch (msg.kind) {
			case TAB_SYNC_MESSAGE_KINDS.patch:
				if (isSensitive(store, msg.path)) return;
				if (opts.accept && !opts.accept({
					path: msg.path,
					value: msg.value
				})) return;
				store.applyExternal(setIn(store.getValues(), msg.path, msg.value), { origin: "external" });
				return;
			case TAB_SYNC_MESSAGE_KINDS.state:
				if (msg.to !== void 0 && msg.to !== id) return;
				applyTree(msg.values, msg.to !== void 0);
				return;
			case TAB_SYNC_MESSAGE_KINDS.hello:
				if (leader) post({
					kind: TAB_SYNC_MESSAGE_KINDS.state,
					from: id,
					values: shareable(),
					to: msg.from
				});
				return;
		}
	});
	const handle = {
		connected: channel !== void 0,
		isLeader: () => leader,
		disconnect() {
			if (closed) return;
			closed = true;
			off?.();
			channel?.close();
			releaseLock?.();
			if (channel && locks) setLeader(false);
			opts.gate?.bind(null);
		}
	};
	opts.gate?.bind(handle);
	post({
		kind: TAB_SYNC_MESSAGE_KINDS.hello,
		from: id
	});
	return handle;
}
/** Create a {@link LeaderGate}; pass it to `useTabSync(form, { gate })`. */
function createLeaderGate() {
	let current = null;
	return {
		isLeader: () => current?.isLeader() ?? true,
		bind(handle) {
			current = handle;
		}
	};
}
/**
* Multi-tab sync as a store plugin (non-React hosts). In React prefer
* `useTabSync(form, opts)`: StrictMode creates a throwaway twin store whose
* plugins are never torn down.
*/
function tabSync(opts) {
	const handles = /* @__PURE__ */ new Set();
	return {
		name: "tabSync",
		isLeader: () => {
			for (const h of handles) if (h.isLeader()) return true;
			return false;
		},
		setup(store) {
			const h = connectTabSync(store, opts);
			handles.add(h);
			return () => {
				handles.delete(h);
				h.disconnect();
			};
		}
	};
}
//#endregion
export { TAB_SYNC_MESSAGE_KINDS, TAB_SYNC_PREFIX, broadcastSyncChannel, connectTabSync, createLeaderGate, tabSync };
