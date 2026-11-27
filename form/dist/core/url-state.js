import { deepEqual } from "./path.js";
//#region src/core/url-state.ts
/** Default debounce of both plugins (ms). */
const LIVE_DEBOUNCE_MS = 250;
/** Emit the payload after changes settle — the "no submit button" mode of a filter or search form. */
function live(opts) {
	const debounceMs = opts.debounceMs ?? 250;
	return {
		name: "live",
		setup(store) {
			let timer;
			const off = store.onEvent((e) => {
				if (e.type !== "change" && e.type !== "reset") return;
				clearTimeout(timer);
				timer = setTimeout(() => opts.onChange(store.serialize()), debounceMs);
			});
			return () => {
				clearTimeout(timer);
				off();
			};
		}
	};
}
/** The current page's query string via `history.replaceState` + `popstate`. Safe on the server (empty, no writes). */
function createHistorySearchAdapter() {
	const hasWindow = typeof window !== "undefined";
	return {
		read: () => new URLSearchParams(hasWindow ? window.location.search : ""),
		write: (params) => {
			if (!hasWindow) return;
			const url = new URL(window.location.href);
			url.search = params.toString();
			window.history.replaceState(window.history.state, "", url);
		},
		subscribe: (cb) => {
			if (!hasWindow) return () => {};
			window.addEventListener("popstate", cb);
			return () => window.removeEventListener("popstate", cb);
		}
	};
}
const isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
/** Decode one key from the params, typed by its default; `undefined` when absent or malformed. */
function decodeParam(params, key, fallback) {
	if (Array.isArray(fallback)) return params.has(key) ? params.getAll(key) : void 0;
	const raw = params.get(key);
	if (raw === null) return void 0;
	if (typeof fallback === "number") {
		const n = Number(raw);
		return raw.trim() !== "" && Number.isFinite(n) ? n : void 0;
	}
	if (typeof fallback === "boolean") return raw === "true";
	return raw;
}
/** Write the mirrored keys into a copy of `base` (other params kept): defaults omitted, arrays repeated. */
function encodeParams(base, values, defaults, keys) {
	const out = new URLSearchParams(base);
	for (const key of keys) {
		out.delete(key);
		const v = values[key];
		if (v === void 0 || v === null || v === "" || deepEqual(v, defaults[key])) continue;
		if (Array.isArray(v)) for (const item of v) out.append(key, String(item));
		else out.set(key, String(v));
	}
	return out;
}
/** Mirror filter values to the query string and back. */
function urlState(opts) {
	const debounceMs = opts.debounceMs ?? 250;
	return {
		name: "urlState",
		setup(store) {
			let timer;
			const initial = store.getValues();
			const defaults = isRecord(initial) ? initial : {};
			const keys = opts.keys ?? Object.keys(defaults);
			/** Values the URL describes: every mirrored key, its default when the URL omits it. */
			const fromUrl = () => {
				const params = opts.adapter.read();
				const out = {};
				for (const k of keys) out[k] = decodeParam(params, k, defaults[k]) ?? defaults[k];
				return out;
			};
			let applying = false;
			const apply = () => {
				const current = store.getValues();
				const next = {
					...isRecord(current) ? current : {},
					...fromUrl()
				};
				if (deepEqual(next, current)) return;
				applying = true;
				store.applyExternal(next, { origin: "external" });
				applying = false;
			};
			apply();
			const offEvents = store.onEvent((e) => {
				if (applying || e.type !== "change" && e.type !== "reset") return;
				if (e.type === "change" && e.origin === "external") return;
				clearTimeout(timer);
				timer = setTimeout(() => {
					const values = store.getValues();
					if (!isRecord(values)) return;
					const next = encodeParams(opts.adapter.read(), values, defaults, keys);
					if (next.toString() !== opts.adapter.read().toString()) opts.adapter.write(next);
				}, debounceMs);
			});
			const offUrl = opts.adapter.subscribe?.(apply);
			return () => {
				clearTimeout(timer);
				offEvents();
				offUrl?.();
			};
		}
	};
}
//#endregion
export { LIVE_DEBOUNCE_MS, createHistorySearchAdapter, decodeParam, encodeParams, live, urlState };
