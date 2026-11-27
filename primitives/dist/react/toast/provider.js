"use client";
import { createToastStore } from "../../core/toast.js";
import { composedContains } from "../../dom/tabbable.js";
import { deepActiveElement } from "../../dom/focus.js";
import { matchesFocusVisible } from "../../dom/focus-visible.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { ToastProviderContext } from "./context.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/toast/provider.tsx
/** Provides a context for creating and managing toasts. Renders no element. */
function ToastProvider(props) {
	const { children, timeout = 5e3, limit = 3, toastManager } = props;
	const [viewport, setViewportState] = React.useState(null);
	const [prevFocusElement, setPrevFocusState] = React.useState(null);
	const viewportRef = React.useRef(null);
	const prevFocusRef = React.useRef(null);
	const [store] = React.useState(() => {
		const created = createToastStore({
			timeout,
			limit,
			focus: {
				active: () => {
					const root = viewportRef.current;
					if (!root) return false;
					const active = deepActiveElement(root.ownerDocument);
					return active !== null && composedContains(root, active) && matchesFocusVisible(active);
				},
				focusToast: (id) => created.getState().toasts.find((t) => t.id === id)?.ref?.current?.focus(),
				restore: () => prevFocusRef.current?.focus({ preventScroll: true })
			}
		});
		return created;
	});
	const setViewport = React.useCallback((element) => {
		viewportRef.current = element;
		setViewportState(element);
	}, []);
	const setPrevFocusElement = React.useCallback((element) => {
		prevFocusRef.current = element;
		setPrevFocusState(element);
	}, []);
	const restoreFocus = React.useCallback(() => prevFocusRef.current?.focus({ preventScroll: true }), []);
	React.useEffect(() => {
		store.sync();
		return () => store.dispose();
	}, [store]);
	useIsoLayoutEffect(() => {
		store.configure({
			timeout,
			limit
		});
	}, [
		store,
		timeout,
		limit
	]);
	React.useEffect(() => {
		if (!toastManager) return void 0;
		return toastManager[" subscribe"](({ action, options }) => {
			const id = options.id;
			if (action === "promise" && options.promise) {
				const handled = store.promise(options.promise, options);
				options.setPromise?.(handled);
			} else if (action === "update" && id) store.update(id, options);
			else if (action === "close") store.close(id, "programmatic");
			else store.add(options);
		});
	}, [store, toastManager]);
	const value = React.useMemo(() => ({
		store,
		viewport,
		setViewport,
		prevFocusElement,
		setPrevFocusElement,
		restoreFocus
	}), [
		store,
		viewport,
		setViewport,
		prevFocusElement,
		setPrevFocusElement,
		restoreFocus
	]);
	return /* @__PURE__ */ jsx(ToastProviderContext.Provider, {
		value,
		children
	});
}
if (process.env.NODE_ENV !== "production") ToastProvider.displayName = "ToastProvider";
//#endregion
export { ToastProvider };
