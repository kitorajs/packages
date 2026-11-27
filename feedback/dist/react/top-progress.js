"use client";
import { useEffect, useRef, useSyncExternalStore } from "react";
//#region src/react/top-progress.ts
/** The store's current state, re-rendering on every change. */
function useTopProgress(store) {
	return useSyncExternalStore(store.subscribe, store.getState, store.getState);
}
/** ms a load must last before the bar shows: a fast navigation never flashes it. */
const TOP_PROGRESS_DELAY_MS = 150;
/**
* Drives `store` from a boolean: `true` starts it after `delay` ms (unless it turns false first, then nothing shows), `false` completes
* it. `undefined` leaves the store alone (it is driven by `start` / `done` calls instead).
*/
function useTopProgressLoading(store, loading, delay = 150) {
	const started = useRef(false);
	useEffect(() => {
		if (loading === void 0) return;
		if (!loading) {
			if (started.current) store.done();
			started.current = false;
			return;
		}
		const id = setTimeout(() => {
			started.current = true;
			store.start();
		}, delay);
		return () => clearTimeout(id);
	}, [
		store,
		loading,
		delay
	]);
}
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(onChange) {
	if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
	const query = window.matchMedia(REDUCED_MOTION);
	query.addEventListener("change", onChange);
	return () => query.removeEventListener("change", onChange);
}
const reducedMotionNow = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(REDUCED_MOTION).matches;
/** Whether the user asked for reduced motion; false on the server and where `matchMedia` is missing. */
function usePrefersReducedMotion() {
	return useSyncExternalStore(subscribeReducedMotion, reducedMotionNow, () => false);
}
//#endregion
export { TOP_PROGRESS_DELAY_MS, usePrefersReducedMotion, useTopProgress, useTopProgressLoading };
