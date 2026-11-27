"use client";
import { toast } from "./toaster.js";
import { createContext, useContext, useSyncExternalStore } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/context.tsx
const ToasterContext = /* @__PURE__ */ createContext(toast);
/** Scopes a toaster to a subtree: `useToast()` and `<Toaster />` inside it use `toaster` instead of the app-wide `toast`. */
function ToastProvider({ toaster, children }) {
	return /* @__PURE__ */ jsx(ToasterContext.Provider, {
		value: toaster,
		children
	});
}
/** The nearest toaster: the provider's, else the app-wide one. */
function useToast() {
	return useContext(ToasterContext);
}
/** Every toast in a toaster (all positions, including queued and leaving ones), re-rendering on change. */
function useToasts(toaster, position) {
	const fromContext = useToast();
	const store = (toaster ?? fromContext).store;
	const all = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
	return position === void 0 ? all : all.filter((t) => t.position === position);
}
//#endregion
export { ToastProvider, useToast, useToasts };
