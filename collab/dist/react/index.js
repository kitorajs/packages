"use client";
import { createMemoryHub } from "../core/transport.js";
import { FOLLOW_ACTIONS, decideFollow, sameViewport } from "../core/follow.js";
import { createPresence } from "../core/presence.js";
import { leaveOnPageHide, pointInElement, trackActivity } from "../dom/index.js";
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { elementScope, scopeWhen, useKeyboardOrLocal } from "@kitora/keyboard";
import { jsx } from "react/jsx-runtime";
//#region src/react/index.tsx
const PresenceContext = /* @__PURE__ */ createContext(null);
/** Puts a presence room in context for every hook below. */
function CollabProvider({ presence, trackActivity: track = true, activityTarget, children }) {
	useEffect(() => track ? trackActivity(presence, activityTarget?.current ?? void 0) : void 0, [
		presence,
		track,
		activityTarget
	]);
	useEffect(() => leaveOnPageHide(presence), [presence]);
	return /* @__PURE__ */ jsx(PresenceContext, {
		value: presence,
		children
	});
}
/** The room in context; throws outside a {@link CollabProvider} so a missing provider is loud. */
function usePresenceStore() {
	const store = useContext(PresenceContext);
	if (!store) throw new Error("@kitora/collab: wrap this in <CollabProvider presence={…}>");
	return store;
}
/** Create a presence room for the component's lifetime (StrictMode-safe: the store is made in an effect). Null until mounted, or when offline. */
function usePresenceRoom(opts) {
	const [store, setStore] = useState(null);
	const latest = useRef(opts);
	latest.current = opts;
	useEffect(() => {
		const o = latest.current;
		const adapter = o.adapter();
		if (!adapter) return;
		const created = createPresence({
			adapter,
			user: o.user,
			idleAfterMs: o.idleAfterMs,
			awayAfterMs: o.awayAfterMs,
			parseCustom: o.parseCustom
		});
		setStore(created);
		return () => {
			created.destroy();
			setStore(null);
		};
	}, [opts.key]);
	return store;
}
/** One in-memory hub for the component's lifetime (made once; later option changes are ignored, use `hub.setLatency`). */
function useMemoryHub(options) {
	const [hub] = useState(() => createMemoryHub(options));
	return hub;
}
/**
* A presence room and its provider in one unstyled element: {@link usePresenceRoom} + {@link CollabProvider},
* with activity counted inside this element. Several rooms on one page (two "screens", one per panel) each
* get their own idle / away. `data-collab-room` is `ready` once the room exists, `pending` before.
*/
function CollabRoom({ fallback = null, scopeActivity = true, className, children, ...room }) {
	const ref = useRef(null);
	const store = usePresenceRoom(room);
	return /* @__PURE__ */ jsx("div", {
		ref,
		"data-collab-room": store ? "ready" : "pending",
		className,
		children: store ? /* @__PURE__ */ jsx(CollabProvider, {
			presence: store,
			activityTarget: scopeActivity ? ref : void 0,
			children
		}) : fallback
	});
}
/** The room in context, or null outside a {@link CollabProvider} (for parts that also take their data as props). */
function useOptionalPresenceStore() {
	return useContext(PresenceContext);
}
const NO_PEERS = [];
const noSubscribe = () => () => {};
const noPeers = () => NO_PEERS;
/** Every client in `store` (self first), or an empty list when `store` is null. Never throws. */
function usePeersIn(store) {
	return useSyncExternalStore(store ? store.subscribe : noSubscribe, store ? store.getPeers : noPeers, store ? store.getPeers : noPeers);
}
/** Every client in the room, self first. Re-renders only when the room changes. */
function usePeers(store) {
	const ctx = useContext(PresenceContext);
	const s = store ?? ctx;
	if (!s) throw new Error("@kitora/collab: usePeers needs a store or a <CollabProvider>");
	return useSyncExternalStore(s.subscribe, s.getPeers, s.getPeers);
}
/** Every client but this one. */
function useOthers() {
	const peers = usePeers();
	return useMemo(() => peers.filter((p) => !p.self), [peers]);
}
/** This client's own entry, once published. */
function useSelf() {
	return usePeers().find((p) => p.self) ?? null;
}
/** Publish this client's pointer over `ref` as its cursor on `surface`; clears on leave. One frame of throttling. */
function useCursorBroadcast(surface, ref, toSurface) {
	const store = usePresenceStore();
	const mapper = useRef(toSurface);
	mapper.current = toSurface;
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		let frame = 0;
		let pending = null;
		const flush = () => {
			frame = 0;
			if (pending) store.update({ cursor: {
				surface,
				...pending
			} });
		};
		const move = (event) => {
			const local = pointInElement(el, event.clientX, event.clientY);
			if (!local) return;
			pending = mapper.current ? mapper.current(local) : local;
			if (!frame) frame = requestAnimationFrame(flush);
		};
		const leave = () => {
			pending = null;
			if (frame) cancelAnimationFrame(frame);
			frame = 0;
			if (store.getLocal().cursor?.surface === surface) store.update({ cursor: null });
		};
		el.addEventListener("pointermove", move);
		el.addEventListener("pointerleave", leave);
		return () => {
			el.removeEventListener("pointermove", move);
			el.removeEventListener("pointerleave", leave);
			leave();
		};
	}, [
		store,
		surface,
		ref
	]);
}
/** The other clients whose cursor is on `surface`. */
function useCursors(surface) {
	const others = useOthers();
	return useMemo(() => others.filter((p) => p.cursor?.surface === surface), [others, surface]);
}
const sameIds = (a, b) => a.length === b.length && a.every((id, i) => id === b[i]);
/** This client's selection on `surface`, published to the room. Uncontrolled by default; controlled with `options.value`. */
function useSharedSelection(surface, options = {}) {
	const store = usePresenceStore();
	const [own, setOwn] = useState(() => {
		if (options.defaultValue) return options.defaultValue;
		const sel = store.getLocal().selection;
		return sel?.surface === surface ? sel.ids : [];
	});
	const controlled = options.value !== void 0;
	const ids = options.value ?? own;
	const onChange = useRef(options.onChange);
	onChange.current = options.onChange;
	useEffect(() => {
		const published = store.getLocal().selection;
		if (ids.length > 0) {
			if (published?.surface !== surface || !sameIds(published.ids, ids)) store.update({ selection: {
				surface,
				ids
			} });
		} else if (published?.surface === surface) store.update({ selection: null });
	}, [
		store,
		surface,
		ids
	]);
	return [ids, useCallback((next) => {
		if (!controlled) setOwn(next);
		onChange.current?.(next);
	}, [controlled])];
}
/** The other clients selecting `id` on `surface`. */
function useSelectors(surface, id) {
	const others = useOthers();
	return useMemo(() => others.filter((p) => p.selection?.surface === surface && p.selection.ids.includes(id)), [
		others,
		surface,
		id
	]);
}
/** Publish this client's viewport on `surface` whenever it changes (what followers copy). */
function useViewportBroadcast(viewport) {
	const store = usePresenceStore();
	useEffect(() => {
		if (!sameViewport(store.getLocal().viewport, viewport)) store.update({ viewport });
	}, [store, viewport]);
}
/** Follow another client's viewport on `surface`: `apply` is called with each new viewport; following stops when they leave or when you call `stop` (wire it to your own pan). */
function useFollow(surface, apply, options = {}) {
	const peers = usePeers();
	const [own, setOwn] = useState(options.defaultFollowingId ?? null);
	const controlled = options.followingId !== void 0;
	const target = controlled ? options.followingId ?? null : own;
	const applyRef = useRef(apply);
	applyRef.current = apply;
	const onChange = useRef(options.onFollowingChange);
	onChange.current = options.onFollowingChange;
	const last = useRef(null);
	/** The target we already reported as gone, so a controlled parent that has not caught up yet is not told twice. */
	const stopped = useRef(null);
	const change = useCallback((next) => {
		if (!controlled) setOwn(next);
		onChange.current?.(next);
	}, [controlled]);
	const decision = target ? decideFollow(peers, target, surface) : null;
	useEffect(() => {
		if (!decision) return;
		if (decision.action === FOLLOW_ACTIONS.stop) {
			if (stopped.current !== target) {
				stopped.current = target;
				change(null);
			}
			return;
		}
		stopped.current = null;
		if (decision.action === FOLLOW_ACTIONS.apply && !sameViewport(last.current, decision.viewport)) {
			last.current = decision.viewport;
			applyRef.current(decision.viewport);
		}
	});
	const follow = useCallback((clientId) => {
		last.current = null;
		stopped.current = null;
		change(clientId);
	}, [change]);
	const stop = useCallback(() => change(null), [change]);
	return {
		following: decision && decision.action !== FOLLOW_ACTIONS.stop ? decision.leader : null,
		follow,
		stop
	};
}
/** The history as data, re-rendering on change. */
function useHistory(source) {
	return useSyncExternalStore(source.subscribe, source.getSnapshot, source.getSnapshot);
}
/** Category the history commands show under in a host's keymap editor or cheatsheet. */
const HISTORY_KEYS_CATEGORY = "History";
/** The default undo / redo keys (keyboard-kit syntax; `Mod` is ⌘ on macOS, Ctrl elsewhere). */
const HISTORY_KEYS = {
	undo: ["Mod+Z"],
	redo: ["Mod+Shift+Z", "Mod+Y"]
};
/**
* Mod+Z undoes, Mod+Shift+Z and Mod+Y redo, while focus is inside `ref` (or anywhere when no ref is
* given). Typing fields keep their own undo. The keys are `@kitora/keyboard` commands: inside a
* `KeyboardProvider` they join the host's keymap (remappable, listed in its cheatsheet); without one a
* private engine handles them.
*/
function useHistoryKeys(source, ref, options = {}) {
	const keyboard = useKeyboardOrLocal();
	const auto = useId();
	const prefix = options.id ?? `collab.history.${auto}`;
	const latest = useRef(source);
	latest.current = source;
	const undoKeys = (options.keys?.undo ?? HISTORY_KEYS.undo).join(" | ");
	const redoKeys = (options.keys?.redo ?? HISTORY_KEYS.redo).join(" | ");
	useEffect(() => {
		const el = ref ? ref.current : null;
		if (ref && !el) return void 0;
		const scope = `${prefix}.scope`;
		const when = el ? scopeWhen(scope) : void 0;
		const undo = `${prefix}.undo`;
		const redo = `${prefix}.redo`;
		const manifest = {
			[undo]: {
				title: "Undo",
				category: HISTORY_KEYS_CATEGORY,
				run: () => latest.current.undo()
			},
			[redo]: {
				title: "Redo",
				category: HISTORY_KEYS_CATEGORY,
				run: () => latest.current.redo()
			}
		};
		const rule = (key, command) => ({
			key,
			command,
			inputs: "ignore",
			...when === void 0 ? {} : { when }
		});
		const rules = [...undoKeys.split(" | ").map((k) => rule(k, undo)), ...redoKeys.split(" | ").map((k) => rule(k, redo))];
		const unscope = el ? elementScope(el, scope) : () => {};
		const unregister = keyboard.register(manifest, "collab");
		const keys = keyboard.keymap.add("default", rules, { source: "collab" });
		return () => {
			keys.dispose();
			unregister();
			unscope();
		};
	}, [
		keyboard,
		ref,
		prefix,
		undoKeys,
		redoKeys
	]);
}
//#endregion
export { CollabProvider, CollabRoom, HISTORY_KEYS, HISTORY_KEYS_CATEGORY, useCursorBroadcast, useCursors, useFollow, useHistory, useHistoryKeys, useMemoryHub, useOptionalPresenceStore, useOthers, usePeers, usePeersIn, usePresenceRoom, usePresenceStore, useSelectors, useSelf, useSharedSelection, useViewportBroadcast };
