"use client";
import { useCallback, useEffect, useRef, useState } from "react";
//#region src/react/async.ts
/** Where an async load is. */
const LOAD_STATUSES = [
	"idle",
	"loading",
	"ready",
	"error"
];
/** Default wait after the last keystroke before loading (ms). */
const DEFAULT_LOAD_DEBOUNCE_MS = 200;
/** Loads `query` through `loader` while `enabled`; see the file header. */
function useAsyncItems(loader, query, enabled, debounceMs = 200) {
	const [items, setItems] = useState([]);
	const [status, setStatus] = useState("idle");
	const [error, setError] = useState(null);
	const [attempt, setAttempt] = useState(0);
	const latest = useRef(loader);
	latest.current = loader;
	useEffect(() => {
		const load = latest.current;
		if (!enabled || !load) return void 0;
		const controller = new AbortController();
		let live = true;
		setStatus("loading");
		const timer = setTimeout(() => {
			load(query, controller.signal).then((result) => {
				if (!live) return;
				setItems(result);
				setError(null);
				setStatus("ready");
			}, (reason) => {
				if (!live || controller.signal.aborted) return;
				setError(reason instanceof Error ? reason.message : String(reason));
				setStatus("error");
			});
		}, debounceMs);
		return () => {
			live = false;
			clearTimeout(timer);
			controller.abort();
		};
	}, [
		query,
		enabled,
		debounceMs,
		attempt
	]);
	return {
		items,
		status,
		error,
		retry: useCallback(() => setAttempt((n) => n + 1), [])
	};
}
//#endregion
export { DEFAULT_LOAD_DEBOUNCE_MS, LOAD_STATUSES, useAsyncItems };
