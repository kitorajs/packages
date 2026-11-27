import { deepEqual, setIn } from "./path.js";
//#region src/core/autosave.ts
/** Save status of one field, held in its `FieldRecord.save` (absent = never saved). */
const SAVE_STATUSES = [
	"saving",
	"saved",
	"error"
];
/** When a field is saved. */
const AUTOSAVE_TRIGGERS = ["blur", "change"];
/** Default debounce for `on: "change"` (ms). */
const AUTOSAVE_DEBOUNCE_MS = 600;
/** Message when a save rejects with something that is not an Error. */
const AUTOSAVE_FAILED_MESSAGE = "Couldn't save";
/** Wire autosave onto a store host. */
function createAutosave(host, opts) {
	const on = opts.on ?? "blur";
	const debounceMs = opts.debounceMs ?? 600;
	const inflight = /* @__PURE__ */ new Map();
	const timers = /* @__PURE__ */ new Map();
	/** N10: is `path` one autosave owns (no `paths` = every path)? */
	const owned = (path) => opts.paths === void 0 || opts.paths.some((p) => path === p || path.startsWith(`${p}.`));
	function run(path) {
		inflight.get(path)?.abort();
		const ctl = new AbortController();
		inflight.set(path, ctl);
		const value = host.getValue(path);
		host.setSave(path, { status: "saving" });
		let pending;
		try {
			pending = opts.save(setIn({}, path, value), {
				path,
				signal: ctl.signal,
				values: host.getValues()
			});
		} catch (err) {
			pending = Promise.reject(err);
		}
		pending.then(() => {
			if (ctl.signal.aborted) return;
			inflight.delete(path);
			if (deepEqual(host.getValue(path), value)) host.commit(path);
			host.setSave(path, { status: "saved" });
		}, (err) => {
			if (ctl.signal.aborted) return;
			inflight.delete(path);
			host.setSave(path, {
				status: "error",
				error: err instanceof Error ? err.message : AUTOSAVE_FAILED_MESSAGE
			});
		});
	}
	/** Save `path` once its edits stop for `debounceMs`. */
	function schedule(path) {
		clearTimeout(timers.get(path));
		timers.set(path, setTimeout(() => {
			timers.delete(path);
			if (host.isDirty(path)) run(path);
		}, debounceMs));
	}
	const off = host.onEvent((e) => {
		if (e.type === "change" && e.origin === "user" && e.paths) {
			for (const p of e.paths) {
				if (!owned(p)) continue;
				if (on === "change") schedule(p);
				else if (host.isDirty(p)) run(p);
			}
			return;
		}
		const path = e.path;
		if (!path || !owned(path)) return;
		if (on === "blur" && e.type === "blur" && host.isDirty(path)) run(path);
		if (on === "change" && e.type === "change" && e.origin === "user") schedule(path);
	});
	return {
		retry: run,
		dispose() {
			off();
			for (const t of timers.values()) clearTimeout(t);
			for (const c of inflight.values()) c.abort();
			timers.clear();
			inflight.clear();
		}
	};
}
//#endregion
export { AUTOSAVE_DEBOUNCE_MS, AUTOSAVE_FAILED_MESSAGE, AUTOSAVE_TRIGGERS, SAVE_STATUSES, createAutosave };
