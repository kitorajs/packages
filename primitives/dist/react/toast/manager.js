"use client";
import { useToastRuntime, useToastValue } from "./context.js";
import * as React from "react";
//#region src/react/toast/manager.ts
/** Returns the array of toasts and the methods to manage them. Must be inside `<Toast.Provider>`. */
function useToastManager() {
	const { store } = useToastRuntime("useToastManager");
	const toasts = useToastValue(store, (state) => state.toasts);
	return React.useMemo(() => ({
		toasts,
		add: (options) => store.add(options),
		close: (toastId) => store.close(toastId, "programmatic"),
		update: (toastId, options) => store.update(toastId, options),
		promise: (promise, options) => store.promise(promise, options)
	}), [store, toasts]);
}
//#endregion
export { useToastManager };
