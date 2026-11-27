"use client";
import { INITIAL_SIDEBAR_STATE, createSidebarStore } from "../core/state.js";
import { loadSidebar, saveSidebar } from "../core/persist.js";
import { resolveMessages } from "../core/messages.js";
import { DEFAULT_BREAKPOINTS, watchBand } from "../dom/band.js";
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/context.tsx
/** Visually hidden but read by screen readers (the live region; the react layer ships no stylesheet). */
const VISUALLY_HIDDEN = {
	position: "absolute",
	width: 1,
	height: 1,
	margin: -1,
	padding: 0,
	overflow: "hidden",
	clip: "rect(0 0 0 0)",
	whiteSpace: "nowrap",
	border: 0
};
/** True when a key event belongs to a text field (the shortcut must not steal ⌘B from an editor). */
function isTyping(event) {
	const el = event.target;
	return el instanceof HTMLElement && (el.isContentEditable || el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement);
}
const SidebarContext = /* @__PURE__ */ createContext(null);
/** No icons registered. */
const NO_ICONS = {};
/** Provides one sidebar's state; see the file header. */
function SidebarProvider({ children, store: given, defaultState, persist, collapse = "rail", side = "left", railWidth: givenRailWidth, breakpoints = DEFAULT_BREAKPOINTS, band: forcedBand, icons = NO_ICONS, location = "", label: givenLabel, toggleShortcut = false, messages: givenMessages }) {
	const railWidth = givenRailWidth ?? (collapse === "rail-labels" ? 72 : 56);
	const messages = useMemo(() => resolveMessages(givenMessages), [givenMessages]);
	const label = givenLabel ?? messages.sidebar;
	const persistRef = useRef(persist);
	persistRef.current = persist;
	const [own] = useState(() => {
		const base = {
			...INITIAL_SIDEBAR_STATE,
			...defaultState
		};
		const start = persist ? loadSidebar(persist.storage, persist.key, base).state : base;
		return createSidebarStore(start, (state) => {
			const p = persistRef.current;
			if (p) saveSidebar(p.storage, p.key, state);
		});
	});
	const store = given ?? own;
	const [watched, setWatched] = useState("desktop");
	useEffect(() => forcedBand ? void 0 : watchBand(setWatched, breakpoints), [forcedBand, breakpoints]);
	const band = forcedBand ?? watched;
	useEffect(() => {
		if (band !== "phone" && store.getState().mobileOpen) store.dispatch({
			type: "set-mobile-open",
			open: false
		});
	}, [band, store]);
	useEffect(() => {
		if (!toggleShortcut || typeof window === "undefined") return void 0;
		const onKey = (event) => {
			if (event.key.toLowerCase() !== "b" || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || isTyping(event)) return;
			event.preventDefault();
			if (band === "desktop") store.dispatch({ type: "toggle" });
			else store.dispatch({
				type: "set-mobile-open",
				open: !store.getState().mobileOpen
			});
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [
		toggleShortcut,
		band,
		store
	]);
	const panelId = `${useId()}sidebar`;
	const [query, setQuery] = useState("");
	const [renaming, setRenaming] = useState(null);
	const [spoken, setSpoken] = useState("");
	const said = useRef(0);
	const announce = useCallback((text) => {
		said.current++;
		setSpoken(`${text}${said.current % 2 === 0 ? "" : "​"}`);
	}, []);
	useEffect(() => {
		let was = store.getState().collapsed;
		return store.subscribe(() => {
			const now = store.getState().collapsed;
			if (now !== was) announce(now ? messages.collapsed : messages.expanded);
			was = now;
		});
	}, [
		store,
		announce,
		messages
	]);
	const value = useMemo(() => ({
		store,
		collapse,
		side,
		railWidth,
		band,
		icons,
		location,
		label,
		panelId,
		query,
		setQuery,
		renaming,
		setRenaming,
		messages,
		announce
	}), [
		store,
		collapse,
		side,
		railWidth,
		band,
		icons,
		location,
		label,
		panelId,
		query,
		renaming,
		messages,
		announce
	]);
	return /* @__PURE__ */ jsxs(SidebarContext.Provider, {
		value,
		children: [children, /* @__PURE__ */ jsx("div", {
			"aria-live": "polite",
			"aria-atomic": "true",
			"data-sidebar-live": "",
			style: VISUALLY_HIDDEN,
			children: spoken
		})]
	});
}
/** The provider's value; throws outside a `SidebarProvider` (a setup error, never a runtime state). */
function useSidebarContext() {
	const ctx = useContext(SidebarContext);
	if (!ctx) throw new Error("@kitora/sidebar: this component needs a <SidebarProvider> above it");
	return ctx;
}
/** A slice of the state; re-renders only when `select` returns a different value (`Object.is`). */
function useSidebarSelector(select) {
	const { store } = useSidebarContext();
	const selectRef = useRef(select);
	selectRef.current = select;
	const read = useCallback(() => selectRef.current(store.getState()), [store]);
	return useSyncExternalStore(store.subscribe, read, read);
}
/** The visible mode for a band, collapse mode and collapsed flag (pure; exported for tests and custom layouts). */
function visibleMode(band, collapse, collapsed) {
	if (band === "phone") return "sheet";
	if (band === "tablet") return collapse === "offcanvas" ? "hidden" : "rail";
	if (!collapsed || collapse === "none") return "panel";
	return collapse === "offcanvas" ? "hidden" : "rail";
}
/** A mode a subtree must draw in regardless of the state: the sheet and the overlay layer force `panel`, the pushed slot under an overlay forces `rail` or `hidden`. */
const ModeOverride = /* @__PURE__ */ createContext(null);
/** Forces the visible mode for its subtree (the ui layer's sheet, `SidebarLayout`'s overlay layer). */
const SidebarModeOverride = ModeOverride.Provider;
/** What a part inside the sidebar should draw: `panel`, `rail`, `hidden` or `sheet`, honouring an override. */
function useSidebarMode() {
	const forced = useContext(ModeOverride);
	const { mode } = useSidebar();
	return forced ?? mode;
}
/** The mode forced on this subtree (the sheet and the overlay layer force `panel`), or null when none is. */
function useForcedMode() {
	return useContext(ModeOverride);
}
/** This sidebar's state and actions (collapsed, mode, band, width, toggle and the rest); call it inside a `SidebarProvider`. */
function useSidebar() {
	const { store, band, collapse } = useSidebarContext();
	const collapsed = useSidebarSelector((s) => s.collapsed);
	const mobileOpen = useSidebarSelector((s) => s.mobileOpen);
	const width = useSidebarSelector((s) => s.width);
	const panel = useSidebarSelector((s) => s.panel);
	return useMemo(() => ({
		collapsed,
		mode: visibleMode(band, collapse, collapsed),
		band,
		mobileOpen,
		width,
		panel,
		toggle: () => band === "desktop" ? store.dispatch({ type: "toggle" }) : store.dispatch({
			type: "set-mobile-open",
			open: !store.getState().mobileOpen
		}),
		setCollapsed: (value) => store.dispatch({
			type: "set-collapsed",
			collapsed: value
		}),
		setMobileOpen: (open) => store.dispatch({
			type: "set-mobile-open",
			open
		}),
		setWidth: (w) => store.dispatch({
			type: "set-width",
			width: w
		}),
		setPanel: (p) => store.dispatch({
			type: "set-panel",
			panel: p
		})
	}), [
		collapsed,
		band,
		collapse,
		mobileOpen,
		width,
		panel,
		store
	]);
}
//#endregion
export { SidebarModeOverride, SidebarProvider, useForcedMode, useSidebar, useSidebarContext, useSidebarMode, useSidebarSelector, visibleMode };
