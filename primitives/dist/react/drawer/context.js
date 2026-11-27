"use client";
import { createContext, useContext } from "react";
//#region src/react/drawer/context.ts
function createNestedSwipeProgressStore() {
	let progress = 0;
	const listeners = /* @__PURE__ */ new Set();
	return {
		getSnapshot: () => progress,
		set(next) {
			const resolved = Number.isFinite(next) ? next : 0;
			if (resolved === progress) return;
			progress = resolved;
			for (const listener of listeners) listener();
		},
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
	};
}
/** The drawer root context of the drawer this one is nested in, or `null`: used to report up and never throws. */
function useParentDrawerContext() {
	return useContext(DrawerRootContext);
}
const DrawerRootContext = /* @__PURE__ */ createContext(null);
/** Inside `Drawer.Root`: the drawer's open state, swipe and snap points; `part` names the caller in the error thrown outside a drawer. */
function useDrawerRootContext(part) {
	const ctx = useContext(DrawerRootContext);
	if (!ctx) throw new Error(`kitora: <${part}> must be used within <Drawer.Root>.`);
	return ctx;
}
const DrawerViewportContext = /* @__PURE__ */ createContext(null);
//#endregion
export { DrawerRootContext, DrawerViewportContext, createNestedSwipeProgressStore, useDrawerRootContext, useParentDrawerContext };
