import { deepEqual, getIn, parsePath, setIn } from "../core/path.js";
import { collectLocal, readMap, syncMap, textPolicy } from "./y-values.js";
import * as Y from "yjs";
//#region src/collab/binding.ts
/** Default name of the doc's root Y.Map that holds the form's values. */
const DEFAULT_ROOT = "form";
/** Default Y.UndoManager capture window (ms): keystrokes closer than this undo as one step. */
const UNDO_CAPTURE_MS = 500;
/** The `meta.history` values the store's undo / redo change events carry. */
const HISTORY_KINDS = {
	undo: "undo",
	redo: "redo"
};
/** Is `path` or any ancestor classified sensitive? */
function isSensitive(store, path) {
	const segs = parsePath(path);
	for (let i = 1; i <= segs.length; i++) if (store.getSensitivity(segs.slice(0, i).join(".")) !== void 0) return true;
	return false;
}
const isRecord = (x) => typeof x === "object" && x !== null && !Array.isArray(x);
/** Bind `store` to `opts.doc`. Returns the live binding; `destroy()` unbinds. */
function bindYjs(store, opts) {
	const { doc } = opts;
	const root = doc.getMap(opts.root ?? "form");
	const LOCAL = { binding: "kitora-form" };
	const SEED = { binding: "kitora-form:seed" };
	const undoManager = new Y.UndoManager(root, {
		trackedOrigins: /* @__PURE__ */ new Set([LOCAL]),
		captureTimeout: opts.captureTimeout ?? 500
	});
	const text = textPolicy(opts.text);
	const exclude = (p) => isSensitive(store, p) || (opts.exclude?.(p) ?? false);
	let ready = false;
	let pulling = false;
	let destroyed = false;
	/** A walk context; `local` collects the paths that stay on this client (sensitive, excluded, not representable). */
	const ctx = () => ({
		text,
		exclude,
		local: /* @__PURE__ */ new Set()
	});
	function push(origin) {
		const values = store.getValues();
		if (!isRecord(values)) return;
		doc.transact(() => syncMap(root, values, "", ctx()), origin);
	}
	/** Apply the doc's values to the store, keeping every local-only path's own value. */
	function pull(origin) {
		const local = store.getValues();
		const keep = ctx();
		collectLocal(local, "", keep);
		let next = readMap(root);
		for (const p of keep.local) {
			const v = getIn(local, p);
			if (v !== void 0) next = setIn(next, p, v);
		}
		if (deepEqual(next, local)) return;
		pulling = true;
		try {
			store.applyExternal(next, { origin });
		} finally {
			pulling = false;
		}
	}
	const observer = (events, txn) => {
		if (destroyed || txn.origin === LOCAL || txn.origin === SEED) return;
		if (opts.onRemoteText && txn.origin !== undoManager) {
			for (const e of events) if (e.target instanceof Y.Text) opts.onRemoteText(e.path.join("."), e.delta);
		}
		pull(txn.origin === undoManager ? "programmatic" : "external");
	};
	root.observeDeep(observer);
	const offEvents = store.onEvent((e) => {
		if (destroyed || !ready || pulling || e.type !== "change" || e.origin === "external") return;
		const history = e.meta?.history;
		if (history === HISTORY_KINDS.undo || history === HISTORY_KINDS.redo) {
			if (history === HISTORY_KINDS.undo) undoManager.undo();
			else undoManager.redo();
			pull("programmatic");
			return;
		}
		push(LOCAL);
	});
	const start = () => {
		if (destroyed) return;
		if (root.size === 0) push(SEED);
		else pull("external");
		ready = true;
	};
	return {
		doc,
		root,
		undoManager,
		ready: opts.whenSynced ? Promise.resolve(opts.whenSynced).then(start) : Promise.resolve(start()),
		undo: () => undoManager.undo() !== null,
		redo: () => undoManager.redo() !== null,
		canUndo: () => undoManager.canUndo(),
		canRedo: () => undoManager.canRedo(),
		destroy() {
			destroyed = true;
			root.unobserveDeep(observer);
			offEvents();
			undoManager.destroy();
		}
	};
}
//#endregion
export { DEFAULT_ROOT, HISTORY_KINDS, UNDO_CAPTURE_MS, bindYjs };
