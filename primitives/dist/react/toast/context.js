"use client";
import * as React from "react";
import { useSyncExternalStore } from "react";
//#region src/react/toast/context.ts
const ToastProviderContext = /* @__PURE__ */ React.createContext(null);
if (process.env.NODE_ENV !== "production") ToastProviderContext.displayName = "ToastProviderContext";
function useToastRuntime(part) {
	const value = React.useContext(ToastProviderContext);
	if (!value) throw new Error(`kitora: <${part}> must be used within <Toast.Provider>.`);
	return value;
}
/** One value of the store's state, re-reading when the store changes. */
function useToastValue(store, select) {
	const read = () => select(store.getState());
	return useSyncExternalStore(store.subscribe, read, read);
}
/** A toast's place in the list. */
function useToastLayout(store, id) {
	const read = () => store.layout().get(id);
	return useSyncExternalStore(store.subscribe, read, read);
}
const ToastRootContext = /* @__PURE__ */ React.createContext(null);
if (process.env.NODE_ENV !== "production") ToastRootContext.displayName = "ToastRootContext";
function useToastRootContext(part) {
	const value = React.useContext(ToastRootContext);
	if (!value) throw new Error(`kitora: <${part}> must be used within <Toast.Root>.`);
	return value;
}
//#endregion
export { ToastProviderContext, ToastRootContext, useToastLayout, useToastRootContext, useToastRuntime, useToastValue };
