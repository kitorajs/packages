import { isAbortError } from "./adapter.js";
//#region src/core/queue.ts
/** Where one item is in its life. */
const UPLOAD_STATUSES = [
	"queued",
	"uploading",
	"done",
	"error",
	"canceled"
];
/** Weight of the newest sample in the throughput average (0–1); higher reacts faster, lower is calmer. */
const RATE_SMOOTHING = .3;
function patch(items, id, fn) {
	return items.map((item) => item.id === id ? fn(item) : item);
}
/** The pure transition function. Out-of-order events (progress after cancel) are ignored. */
function queueReducer(items, action) {
	switch (action.type) {
		case "add": return [...items, ...action.items];
		case "start": return patch(items, action.id, (it) => it.status === "queued" ? {
			...it,
			status: "uploading",
			attempts: it.attempts + 1,
			error: void 0,
			rate: 0,
			sampledAt: action.at
		} : it);
		case "progress": return patch(items, action.id, (it) => {
			if (it.status !== "uploading") return it;
			const loaded = Math.max(it.loaded, Math.min(action.loaded, it.size));
			const dt = it.sampledAt === void 0 ? 0 : (action.at - it.sampledAt) / 1e3;
			const sample = dt > 0 ? (loaded - it.loaded) / dt : it.rate;
			const rate = it.rate === 0 ? sample : it.rate * .7 + sample * RATE_SMOOTHING;
			return {
				...it,
				loaded,
				rate,
				sampledAt: action.at
			};
		});
		case "done": return patch(items, action.id, (it) => it.status === "uploading" ? {
			...it,
			status: "done",
			loaded: it.size,
			rate: 0,
			result: action.result
		} : it);
		case "fail": return patch(items, action.id, (it) => it.status === "uploading" ? {
			...it,
			status: "error",
			rate: 0,
			error: action.error
		} : it);
		case "cancel": return patch(items, action.id, (it) => it.status === "queued" || it.status === "uploading" ? {
			...it,
			status: "canceled",
			rate: 0
		} : it);
		case "retry": return patch(items, action.id, (it) => it.status === "error" || it.status === "canceled" ? {
			...it,
			status: "queued",
			error: void 0
		} : it);
		case "remove": return items.filter((it) => it.id !== action.id);
		case "clear-finished": return items.filter((it) => it.status !== "done" && it.status !== "canceled");
	}
}
/** Ids to start now: queued items in order, up to the free slots under `concurrency`. */
function pickNext(items, concurrency) {
	const running = items.filter((it) => it.status === "uploading").length;
	const free = Math.max(0, concurrency - running);
	return items.filter((it) => it.status === "queued").slice(0, free).map((it) => it.id);
}
/** Summarises a queue; canceled items do not count towards bytes or percent. */
function queueSummary(items) {
	let bytes = 0;
	let loaded = 0;
	let rate = 0;
	const count = {
		queued: 0,
		uploading: 0,
		done: 0,
		error: 0,
		canceled: 0
	};
	for (const it of items) {
		count[it.status] += 1;
		if (it.status === "canceled") continue;
		bytes += it.size;
		loaded += it.loaded;
		if (it.status === "uploading") rate += it.rate;
	}
	const percent = bytes === 0 ? 0 : Math.round(loaded / bytes * 100);
	const remaining = items.filter((it) => it.status === "queued" || it.status === "uploading").reduce((sum, it) => sum + it.size - it.loaded, 0);
	return {
		total: items.length,
		queued: count.queued,
		uploading: count.uploading,
		done: count.done,
		failed: count.error,
		canceled: count.canceled,
		bytes,
		loaded,
		percent,
		rate,
		eta: rate > 0 ? remaining / rate : void 0
	};
}
/** Default number of uploads running at once. */
const DEFAULT_CONCURRENCY = 3;
let idCounter = 0;
function defaultId() {
	idCounter += 1;
	return `up_${Date.now().toString(36)}_${idCounter}`;
}
function fileName(file) {
	return file instanceof File ? file.name : "blob";
}
/** Creates a queue store. See {@link UploadQueue}. */
function createUploadQueue(options) {
	let adapter = options.adapter;
	const concurrency = options.concurrency ?? 3;
	const now = options.now ?? Date.now;
	const createId = options.createId ?? defaultId;
	let started = options.autoStart ?? true;
	let items = [];
	let disposed = false;
	const listeners = /* @__PURE__ */ new Set();
	const controllers = /* @__PURE__ */ new Map();
	const dispatch = (action) => {
		if (disposed) return;
		const next = queueReducer(items, action);
		if (next === items) return;
		items = next;
		for (const listener of listeners) listener();
	};
	const find = (id) => items.find((it) => it.id === id);
	const run = (id) => {
		const item = find(id);
		if (!item) return;
		const controller = new AbortController();
		controllers.set(id, controller);
		dispatch({
			type: "start",
			id,
			at: now()
		});
		adapter.upload(item.file, {
			signal: controller.signal,
			onProgress: (p) => dispatch({
				type: "progress",
				id,
				loaded: p.loaded,
				at: now()
			})
		}).then((result) => {
			dispatch({
				type: "done",
				id,
				result
			});
			const done = find(id);
			if (done?.status === "done") options.onComplete?.(done);
		}).catch((error) => {
			if (isAbortError(error) || controller.signal.aborted) return;
			dispatch({
				type: "fail",
				id,
				error: error instanceof Error ? error.message : String(error)
			});
			const failed = find(id);
			if (failed?.status === "error") options.onError?.(failed);
		}).finally(() => {
			if (controllers.get(id) === controller) controllers.delete(id);
			pump();
		});
	};
	const pump = () => {
		if (!started || disposed) return;
		for (const id of pickNext(items, concurrency)) run(id);
	};
	const abort = (id) => {
		controllers.get(id)?.abort();
		controllers.delete(id);
	};
	return {
		getItems: () => items,
		subscribe(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		add(files) {
			const added = files.map((file) => ({
				id: createId(),
				file,
				name: fileName(file),
				size: file.size,
				status: "queued",
				loaded: 0,
				rate: 0,
				attempts: 0
			}));
			dispatch({
				type: "add",
				items: added
			});
			pump();
			return added.map((it) => it.id);
		},
		start() {
			started = true;
			pump();
		},
		cancel(id) {
			abort(id);
			dispatch({
				type: "cancel",
				id
			});
			pump();
		},
		retry(id) {
			dispatch({
				type: "retry",
				id
			});
			pump();
		},
		remove(id) {
			abort(id);
			dispatch({
				type: "remove",
				id
			});
			pump();
		},
		cancelAll() {
			for (const it of items) if (it.status === "queued" || it.status === "uploading") {
				abort(it.id);
				dispatch({
					type: "cancel",
					id: it.id
				});
			}
		},
		retryFailed() {
			for (const it of items) if (it.status === "error") dispatch({
				type: "retry",
				id: it.id
			});
			pump();
		},
		clearFinished() {
			dispatch({ type: "clear-finished" });
		},
		setAdapter(next) {
			adapter = next;
		},
		dispose() {
			for (const controller of controllers.values()) controller.abort();
			controllers.clear();
			disposed = true;
			listeners.clear();
		}
	};
}
//#endregion
export { DEFAULT_CONCURRENCY, UPLOAD_STATUSES, createUploadQueue, pickNext, queueReducer, queueSummary };
