"use client";
import { estimateMeasurer } from "../core/text.js";
import { DEFAULT_KEYMAP } from "../core/keys.js";
import { createBoardStore } from "../core/board.js";
import { canvasMeasurer } from "../dom/measure.js";
import { browserBoardFiles } from "../dom/files.js";
import { commandFor, strokeOf } from "./keys.js";
import { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { detectPlatform } from "@kitora/keyboard";
import { useHydrated } from "@kitora/primitives/react";
import { jsx } from "react/jsx-runtime";
//#region src/react/context.tsx
const WhiteboardContext = /* @__PURE__ */ createContext(null);
/** Read the board context (store, measurer, renderers, files, viewport); throws outside `WhiteboardRoot`. */
function useWhiteboard() {
	const ctx = useContext(WhiteboardContext);
	if (!ctx) throw new Error("useWhiteboard must be used inside <WhiteboardRoot>");
	return ctx;
}
/** Subscribe to a slice of board state; re-renders only when the slice changes (by reference). */
function useBoardState(select, store) {
	const ctx = useContext(WhiteboardContext);
	const s = store ?? ctx?.store;
	if (!s) throw new Error("useBoardState needs a store or a <WhiteboardRoot>");
	return useSyncExternalStore(s.subscribe, () => select(s.getState()), () => select(s.getState()));
}
/** A store that lives as long as the component. Options are read once, like `useState`'s initialiser. */
function useBoardStore(options = {}) {
	const [store] = useState(() => createBoardStore(options));
	return store;
}
/** One shared empty map, so a root without renderers keeps a stable context value. */
const NO_RENDERERS = {};
/** World units an arrow key moves the selection, and with Shift. */
const NUDGE = 1;
const NUDGE_BIG = 10;
/** Arrow nudges as bindings for the keyboard kit's matcher (the board keymap stays the host's to rebind). */
const NUDGE_KEYS = {
	left: ["ArrowLeft"],
	right: ["ArrowRight"],
	up: ["ArrowUp"],
	down: ["ArrowDown"],
	bigLeft: ["Shift+ArrowLeft"],
	bigRight: ["Shift+ArrowRight"],
	bigUp: ["Shift+ArrowUp"],
	bigDown: ["Shift+ArrowDown"]
};
const NUDGE_BY = {
	left: [-1, 0],
	right: [NUDGE, 0],
	up: [0, -1],
	down: [0, NUDGE],
	bigLeft: [-10, 0],
	bigRight: [NUDGE_BIG, 0],
	bigUp: [0, -10],
	bigDown: [0, NUDGE_BIG]
};
const READ_ONLY_COMMANDS = /* @__PURE__ */ new Set([
	"zoomIn",
	"zoomOut",
	"zoomReset",
	"zoomFit",
	"escape",
	"copy",
	"selectAll",
	"tool:select",
	"tool:hand"
]);
/** Same members, any order: a controlled selection equal to the store's must not re-select. */
function sameIds(a, b) {
	if (a.size !== b.size) return false;
	for (const id of a) if (!b.has(id)) return false;
	return true;
}
/**
* The whiteboard's root: owns (or adopts) a board store, measures the viewport, routes keys through the
* keymap and shares it all with the parts inside. Unstyled; it renders a focusable `role="application"` div.
*/
function WhiteboardRoot({ store: given, options, doc, defaultDoc, onDocChange, selection, onSelectionChange, tool, onToolChange, files = browserBoardFiles, keymap = DEFAULT_KEYMAP, renderers = NO_RENDERERS, measurer: givenMeasurer, readOnly = false, fitOnMount = false, label = "Whiteboard", children, onKeyDown, onKeyUp, ...rest }) {
	const hydrated = useHydrated();
	const optionsMeasurer = options?.measurer;
	const measurer = useMemo(() => givenMeasurer ?? optionsMeasurer ?? (hydrated ? canvasMeasurer() : estimateMeasurer), [
		givenMeasurer,
		optionsMeasurer,
		hydrated
	]);
	const latestMeasurer = useRef(measurer);
	latestMeasurer.current = measurer;
	const [own] = useState(() => given ?? createBoardStore({
		...options,
		measurer: { measure: (text, fontSize) => latestMeasurer.current.measure(text, fontSize) },
		...defaultDoc ? { doc: defaultDoc } : {},
		...doc ? { doc } : {},
		...tool ? { tool } : {}
	}));
	const store = given ?? own;
	const ref = useRef(null);
	const [viewport, setViewport] = useState({
		w: 0,
		h: 0
	});
	const [panKey, setPanKey] = useState(false);
	const [platform] = useState(detectPlatform);
	useEffect(() => {
		if (doc && doc !== store.doc()) store.setDoc(doc);
	}, [doc, store]);
	useEffect(() => {
		if (selection && !sameIds(selection, store.getState().selection)) store.select(selection);
	}, [selection, store]);
	useEffect(() => {
		if (tool && tool !== store.getState().tool) store.setTool(tool);
	}, [tool, store]);
	const docCb = useRef(onDocChange);
	const selCb = useRef(onSelectionChange);
	const toolCb = useRef(onToolChange);
	useEffect(() => {
		docCb.current = onDocChange;
		selCb.current = onSelectionChange;
		toolCb.current = onToolChange;
	});
	useEffect(() => store.subscribe((state, prev) => {
		if (state.history.present !== prev.history.present) docCb.current?.(state.history.present);
		if (state.selection !== prev.selection) selCb.current?.(state.selection);
		if (state.tool !== prev.tool) toolCb.current?.(state.tool);
	}), [store]);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const ro = new ResizeObserver(([entry]) => {
			if (entry) setViewport({
				w: entry.contentRect.width,
				h: entry.contentRect.height
			});
		});
		ro.observe(el);
		return () => ro.disconnect();
	}, []);
	const fitted = useRef(false);
	useEffect(() => {
		if (!fitOnMount || fitted.current || viewport.w === 0) return;
		fitted.current = true;
		if (store.doc().order.length > 0) store.run("zoomFit", viewport);
	}, [
		fitOnMount,
		viewport,
		store
	]);
	const value = useMemo(() => ({
		store,
		measurer,
		renderers,
		files,
		viewport,
		panKey,
		readOnly
	}), [
		store,
		measurer,
		renderers,
		files,
		viewport,
		panKey,
		readOnly
	]);
	return /* @__PURE__ */ jsx(WhiteboardContext.Provider, {
		value,
		children: /* @__PURE__ */ jsx("div", {
			ref,
			role: "application",
			"aria-label": label,
			"aria-roledescription": "whiteboard",
			tabIndex: 0,
			"data-whiteboard": "",
			"data-readonly": readOnly ? "" : void 0,
			"data-panning": panKey ? "" : void 0,
			...rest,
			onKeyDown: (e) => {
				onKeyDown?.(e);
				if (e.defaultPrevented || store.getState().editingId) return;
				if (e.target instanceof HTMLElement && e.target !== e.currentTarget && e.target.closest("input, textarea, select, [contenteditable=true]")) return;
				if (e.key === " ") {
					setPanKey(true);
					e.preventDefault();
					return;
				}
				const press = strokeOf(e.nativeEvent);
				const nudge = commandFor(press, NUDGE_KEYS, platform);
				if (nudge) {
					if (readOnly && store.getState().selection.size > 0) return;
					const [dx, dy] = NUDGE_BY[nudge];
					store.nudge(dx, dy);
					e.preventDefault();
					return;
				}
				const command = commandFor(press, keymap, platform);
				if (!command || readOnly && !READ_ONLY_COMMANDS.has(command)) return;
				if (store.run(command, viewport)) e.preventDefault();
			},
			onKeyUp: (e) => {
				onKeyUp?.(e);
				if (e.key === " ") setPanKey(false);
			},
			children
		})
	});
}
//#endregion
export { WhiteboardRoot, useBoardState, useBoardStore, useWhiteboard };
