import { isRecord } from "../core/model.js";
import * as Y from "yjs";
import { Awareness, applyAwarenessUpdate, encodeAwarenessUpdate, removeAwarenessStates } from "y-protocols/awareness";
//#region src/yjs/index.ts
/** y-protocols awareness as a {@link PresenceAdapter}. The awareness stays the caller's: `destroy` only unbinds. */
function yAwarenessPresence(awareness) {
	const listeners = /* @__PURE__ */ new Set();
	let states = /* @__PURE__ */ new Map();
	const read = () => {
		const next = /* @__PURE__ */ new Map();
		for (const [id, state] of awareness.getStates()) {
			const raw = state;
			next.set(String(id), raw);
		}
		states = next;
	};
	read();
	const onChange = () => {
		read();
		for (const l of listeners) l();
	};
	awareness.on("change", onChange);
	return {
		clientId: String(awareness.clientID),
		setLocalState(state) {
			awareness.setLocalState(state ? { ...state } : null);
		},
		getStates: () => states,
		subscribe(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		destroy() {
			awareness.off("change", onChange);
			listeners.clear();
		}
	};
}
/** Wire message kinds of {@link connectYDoc}. Canonical list. */
const Y_MESSAGE_KINDS = {
	sync1: "sync1",
	sync2: "sync2",
	update: "update",
	awareness: "awareness"
};
/** Marker on every message, so presence and doc traffic can share one transport. */
const Y_NAMESPACE = "kitora-collab/yjs";
/** How long a joiner waits for a peer's state before treating itself as alone (ms). */
const SYNC_TIMEOUT_MS = 300;
function asYMessage(x) {
	if (!isRecord(x) || x.ns !== "kitora-collab/yjs" || typeof x.from !== "string") return null;
	const { from } = x;
	switch (x.kind) {
		case Y_MESSAGE_KINDS.sync1: return x.sv instanceof Uint8Array && typeof x.reply === "boolean" ? {
			ns: Y_NAMESPACE,
			kind: Y_MESSAGE_KINDS.sync1,
			from,
			sv: x.sv,
			reply: x.reply
		} : null;
		case Y_MESSAGE_KINDS.sync2: return x.update instanceof Uint8Array && typeof x.to === "string" ? {
			ns: Y_NAMESPACE,
			kind: Y_MESSAGE_KINDS.sync2,
			from,
			to: x.to,
			update: x.update
		} : null;
		case Y_MESSAGE_KINDS.update:
		case Y_MESSAGE_KINDS.awareness: return x.update instanceof Uint8Array ? {
			ns: Y_NAMESPACE,
			kind: x.kind,
			from,
			update: x.update
		} : null;
		default: return null;
	}
}
/** Connect `doc` and its awareness to every peer on `transport`. */
function connectYDoc(doc, transport, opts = {}) {
	const ownsAwareness = !opts.awareness;
	const awareness = opts.awareness ?? new Awareness(doc);
	const me = `${doc.clientID}-${Math.random().toString(36).slice(2)}`;
	const REMOTE = { connection: me };
	let markSynced = () => {};
	const whenSynced = new Promise((resolve) => {
		markSynced = resolve;
	});
	const send = (msg) => transport.send(msg);
	const sendAwareness = (clients) => send({
		ns: Y_NAMESPACE,
		kind: Y_MESSAGE_KINDS.awareness,
		from: me,
		update: encodeAwarenessUpdate(awareness, clients)
	});
	const off = transport.subscribe((data) => {
		const msg = asYMessage(data);
		if (!msg || msg.from === me) return;
		switch (msg.kind) {
			case Y_MESSAGE_KINDS.sync1:
				send({
					ns: Y_NAMESPACE,
					kind: Y_MESSAGE_KINDS.sync2,
					from: me,
					to: msg.from,
					update: Y.encodeStateAsUpdate(doc, msg.sv)
				});
				if (msg.reply) {
					send({
						ns: Y_NAMESPACE,
						kind: Y_MESSAGE_KINDS.sync1,
						from: me,
						sv: Y.encodeStateVector(doc),
						reply: false
					});
					if (awareness.getLocalState() !== null) sendAwareness([doc.clientID]);
				}
				return;
			case Y_MESSAGE_KINDS.sync2:
				if (msg.to !== me) return;
				Y.applyUpdate(doc, msg.update, REMOTE);
				markSynced();
				return;
			case Y_MESSAGE_KINDS.update:
				Y.applyUpdate(doc, msg.update, REMOTE);
				return;
			case Y_MESSAGE_KINDS.awareness:
				applyAwarenessUpdate(awareness, msg.update, REMOTE);
				return;
		}
	});
	const onDocUpdate = (update, origin) => {
		if (origin !== REMOTE) send({
			ns: Y_NAMESPACE,
			kind: Y_MESSAGE_KINDS.update,
			from: me,
			update
		});
	};
	const onAwareness = (changes, origin) => {
		if (origin !== REMOTE) sendAwareness([
			...changes.added,
			...changes.updated,
			...changes.removed
		]);
	};
	doc.on("update", onDocUpdate);
	awareness.on("update", onAwareness);
	send({
		ns: Y_NAMESPACE,
		kind: Y_MESSAGE_KINDS.sync1,
		from: me,
		sv: Y.encodeStateVector(doc),
		reply: true
	});
	const timer = setTimeout(markSynced, opts.syncTimeoutMs ?? 300);
	let destroyed = false;
	return {
		doc,
		awareness,
		whenSynced,
		destroy() {
			if (destroyed) return;
			destroyed = true;
			clearTimeout(timer);
			removeAwarenessStates(awareness, [doc.clientID], "leave");
			doc.off("update", onDocUpdate);
			awareness.off("update", onAwareness);
			off();
			transport.close();
			if (ownsAwareness) awareness.destroy();
		}
	};
}
/** The `meta` key a step's label is stored under on a Y.UndoManager stack item. */
const Y_LABEL_META = "kitora-collab:label";
/** A `Y.UndoManager` as a {@link HistorySource}. Steps without a label read as `fallbackLabel`. */
function yUndoHistory(manager, fallbackLabel = "Edit") {
	const listeners = /* @__PURE__ */ new Set();
	let pending = null;
	let snapshot = null;
	const at = /* @__PURE__ */ new WeakMap();
	let nextId = 1;
	const ids = /* @__PURE__ */ new WeakMap();
	const labelOf = (item) => {
		const value = item.meta.get(Y_LABEL_META);
		return typeof value === "string" ? value : fallbackLabel;
	};
	const idOf = (item) => {
		const seen = ids.get(item);
		if (seen !== void 0) return seen;
		const id = nextId++;
		ids.set(item, id);
		return id;
	};
	const changed = () => {
		snapshot = null;
		for (const l of listeners) l();
	};
	const onAdded = (event) => {
		const carried = manager.currStackItem;
		if (carried) {
			event.stackItem.meta.set(Y_LABEL_META, labelOf(carried));
			at.set(event.stackItem, at.get(carried) ?? Date.now());
			ids.set(event.stackItem, idOf(carried));
		} else {
			event.stackItem.meta.set(Y_LABEL_META, pending ?? fallbackLabel);
			at.set(event.stackItem, Date.now());
			pending = null;
		}
		changed();
	};
	const onUpdated = (event) => {
		pending = null;
		at.set(event.stackItem, Date.now());
		changed();
	};
	manager.on("stack-item-added", onAdded);
	manager.on("stack-item-updated", onUpdated);
	manager.on("stack-item-popped", changed);
	manager.on("stack-cleared", changed);
	const entry = (item) => ({
		id: idOf(item),
		label: labelOf(item),
		at: at.get(item) ?? 0,
		size: 1
	});
	return {
		getSnapshot() {
			if (!snapshot) {
				const applied = manager.undoStack.map(entry);
				const undone = manager.redoStack.map(entry).toReversed();
				snapshot = {
					entries: [...applied, ...undone],
					index: applied.length,
					canUndo: applied.length > 0,
					canRedo: undone.length > 0
				};
			}
			return snapshot;
		},
		subscribe(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		undo: () => {
			manager.undo();
		},
		redo: () => {
			manager.redo();
		},
		goto(target) {
			let guard = manager.undoStack.length + manager.redoStack.length + 1;
			while (manager.undoStack.length > target && guard-- > 0) manager.undo();
			while (manager.undoStack.length < target && manager.redoStack.length > 0 && guard-- > 0) manager.redo();
		},
		label(text) {
			pending = text;
		},
		destroy() {
			manager.off("stack-item-added", onAdded);
			manager.off("stack-item-updated", onUpdated);
			manager.off("stack-item-popped", changed);
			manager.off("stack-cleared", changed);
			listeners.clear();
		}
	};
}
//#endregion
export { SYNC_TIMEOUT_MS, Y, Y_LABEL_META, Y_MESSAGE_KINDS, Y_NAMESPACE, connectYDoc, yAwarenessPresence, yUndoHistory };
