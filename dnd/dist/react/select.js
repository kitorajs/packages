"use client";
import { DRAG_PHASES } from "../core/vocabulary.js";
import { ORIGIN } from "../core/geometry.js";
import { useCallback, useMemo, useRef, useSyncExternalStore } from "react";
//#region src/react/select.ts
/** The state a hook reports before its instance exists (first render, server render). */
const IDLE_DRAG_STATE = {
	phase: DRAG_PHASES[0],
	source: null,
	origin: null,
	pointer: null,
	transform: ORIGIN,
	over: null,
	operation: "move",
	projection: null
};
const noopSubscribe = () => () => {};
const idle = () => IDLE_DRAG_STATE;
const hubs = /* @__PURE__ */ new WeakMap();
/** The ids a publish from `prev` to `next` can affect: both source batches (their phase) and both targets (their position). */
function touchedIds(prev, next) {
	const ids = /* @__PURE__ */ new Set();
	for (const id of prev.source?.ids ?? []) ids.add(id);
	for (const id of next.source?.ids ?? []) ids.add(id);
	if (prev.over) ids.add(prev.over.id);
	if (next.over) ids.add(next.over.id);
	return ids;
}
function hubFor(engine) {
	const known = hubs.get(engine);
	if (known) return known;
	const listeners = /* @__PURE__ */ new Map();
	let last = engine.getState();
	let detach = null;
	const onPublish = () => {
		const next = engine.getState();
		const prev = last;
		last = next;
		for (const id of touchedIds(prev, next)) for (const listener of listeners.get(id) ?? []) listener();
	};
	const hub = { subscribe(key, listener) {
		if (!detach) {
			last = engine.getState();
			detach = engine.subscribe(onPublish);
		}
		const set = listeners.get(key) ?? /* @__PURE__ */ new Set();
		set.add(listener);
		listeners.set(key, set);
		return () => {
			set.delete(listener);
			if (set.size === 0) listeners.delete(key);
			if (listeners.size === 0 && detach) {
				detach();
				detach = null;
			}
		};
	} };
	hubs.set(engine, hub);
	return hub;
}
/**
* A value derived from the drag state, re-rendering only when `equal` says it
* changed (default `Object.is`, so return primitives or stable objects).
* `select` may be a new closure every render; the latest one is used.
*/
function useDndSelector(dnd, select, equal = Object.is) {
	const latest = useRef({
		select,
		equal
	});
	latest.current = {
		select,
		equal
	};
	const cache = useRef(null);
	const pick = useCallback((state) => {
		const last = cache.current;
		const current = latest.current.select;
		if (last && last.state === state && last.select === current) return last.value;
		const value = current(state);
		const kept = last && latest.current.equal(last.value, value) ? last.value : value;
		cache.current = {
			state,
			select: current,
			value: kept
		};
		return kept;
	}, []);
	const getState = dnd ? dnd.engine.getState : idle;
	const snapshot = useCallback(() => pick(getState()), [getState, pick]);
	const serverSnapshot = useCallback(() => pick(IDLE_DRAG_STATE), [pick]);
	return useSyncExternalStore(dnd ? dnd.engine.subscribe : noopSubscribe, snapshot, serverSnapshot);
}
/**
* `useDndSelector` for a value that depends only on whether item `key` is the
* source (or in its batch) or the target: woken only when `key` is touched
* (see the file header), so a list's per-move cost does not grow with its length.
* A selector reading anything else (the pointer, another item) must use `useDndSelector`.
*/
function useDndKeyedSelector(dnd, key, select) {
	const engine = dnd?.engine ?? null;
	const subscribe = useMemo(() => engine ? (listener) => hubFor(engine).subscribe(key, listener) : noopSubscribe, [engine, key]);
	const latest = useRef(select);
	latest.current = select;
	const cache = useRef(null);
	const getState = engine ? engine.getState : idle;
	const snapshot = useCallback(() => {
		const state = getState();
		const last = cache.current;
		if (last && last.state === state) return last.value;
		const value = latest.current(state);
		const kept = last && Object.is(last.value, value) ? last.value : value;
		cache.current = {
			state,
			value: kept
		};
		return kept;
	}, [getState]);
	const serverSnapshot = useCallback(() => latest.current(IDLE_DRAG_STATE), []);
	return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
//#endregion
export { IDLE_DRAG_STATE, useDndKeyedSelector, useDndSelector };
