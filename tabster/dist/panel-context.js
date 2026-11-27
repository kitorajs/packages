"use client";
import * as React from "react";
import { usePanel, usePanelEvent } from "@kitora/dock";
import { jsx } from "react/jsx-runtime";
//#region src/panel-context.tsx
/**
* Per-panel context — exposes the panel's render props (id, title, params,
* isActive, the dock's api) to anything rendered inside the panel without
* prop drilling. Tabster wraps every panel render in this provider;
* consumers read via the hooks below.
*
* Use cases:
*   - subscribe to your own panel's close / focus / visibility events
*   - read panel params from a deep child without threading props
*   - imperatively rename the tab from inside the panel body
*   - access the dock's api to add a sibling tab from a button
*/
const TabsterPanelContext = /* @__PURE__ */ React.createContext(null);
/** Internal — wraps every rendered panel. */
function TabsterPanelProvider({ value, children }) {
	return /* @__PURE__ */ jsx(TabsterPanelContext.Provider, {
		value,
		children
	});
}
/**
* Read the panel's render props (id / title / params / isActive / api).
* Throws if used outside a Tabster panel.
*/
function useTabsterPanel() {
	const ctx = React.useContext(TabsterPanelContext);
	if (!ctx) throw new Error("[Tabster] useTabsterPanel must be used inside a Tabster panel component.");
	return declared(ctx);
}
/** Returns null instead of throwing — handy for shared components. */
function useOptionalTabsterPanel() {
	const ctx = React.useContext(TabsterPanelContext);
	return ctx ? declared(ctx) : null;
}
/**
* The context value typed with the caller's declared params shape `P`.
* Boundary cast, the only one in the kit: the dock stores params as JSON and
* cannot know a caller's shape, so `P` is taken on the caller's word, the
* same contract a panel component's own `props.params` type states.
*/
function declared(ctx) {
	return ctx;
}
/**
* The panel's own handle from the dock (`id`, `isActive`, `isVisible`,
* `close()`, `setTitle()`). It was dockview's panel api before the move to
* `@kitora/dock`.
*/
function useTabsterPanelApi() {
	return usePanel();
}
/** The dock's api — open a sibling tab from inside a panel without threading refs. */
function useTabsterContainerApi() {
	return useTabsterPanel().api;
}
/** The current panel's params, typed as `P`; throws outside a Tabster panel. */
function useTabsterPanelParams() {
	return useTabsterPanel().params;
}
/**
* Run a callback when this panel is closed.
*
* Implementation: the dock unmounts the panel component on close, so we
* piggy-back on React's `useEffect` cleanup. Use this when you don't
* want to scatter `useEffect(() => () => …, [])` everywhere — the
* latest-handler-ref pattern is built in so closure freshness is safe.
*
*   useTabsterPanelClose(() => {
*     terminal.session.close()
*     ws.close()
*   })
*
* Note: with `renderer: 'onlyWhenVisible'` (Tabster's default) this
* also fires on tab switch. Use `renderer: 'always'` for long-lived
* panels (terminals, websockets) so this only runs on real close.
*/
function useTabsterPanelClose(handler) {
	const ref = React.useRef(handler);
	React.useEffect(() => {
		ref.current = handler;
	});
	React.useEffect(() => {
		return () => {
			ref.current();
		};
	}, []);
}
/**
* Calls `handler(next)` when a dock panel event flips one boolean of this
* panel from the value it had at mount, so a change is reported once and
* the mount itself is not reported (only changes are, as before).
*/
function usePanelFlag(initial, on, off, handler) {
	const ref = React.useRef(handler);
	const last = React.useRef(initial);
	React.useEffect(() => {
		ref.current = handler;
	});
	usePanelEvent((event) => {
		if (event.type !== on && event.type !== off) return;
		const next = event.type === on;
		if (next === last.current) return;
		last.current = next;
		ref.current(next);
	});
}
/** Subscribe to visibility (active tab vs hidden behind another tab or a maximised group). */
function useTabsterPanelVisible(handler) {
	usePanelFlag(usePanel().isVisible, "shown", "hidden", handler);
}
/** Subscribe to the active state of just this panel (its group's visible tab or not). */
function useTabsterPanelActive(handler) {
	usePanelFlag(usePanel().isActive, "active", "inactive", handler);
}
//#endregion
export { TabsterPanelProvider, useOptionalTabsterPanel, useTabsterContainerApi, useTabsterPanel, useTabsterPanelActive, useTabsterPanelApi, useTabsterPanelClose, useTabsterPanelParams, useTabsterPanelVisible };
