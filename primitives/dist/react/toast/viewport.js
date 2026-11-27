"use client";
import { createFocusGuard } from "../../dom/focus-guards.js";
import { composedContains } from "../../dom/tabbable.js";
import { deepActiveElement } from "../../dom/focus.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useStableCallback } from "../useStableCallback.js";
import { visuallyHidden } from "../visuallyHidden.js";
import { useToastRuntime, useToastValue } from "./context.js";
import { useToastViewportInteractions } from "./use-toast-viewport.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/toast/viewport.tsx
/** An invisible tab stop (`dom/focus-guards.ts`) catching focus that leaves the viewport by Tab. The guard element itself is made by the dom layer and sits in this empty host. */
function FocusGuard({ onFocus }) {
	const host = React.useRef(null);
	const latest = useStableCallback(onFocus);
	useIsoLayoutEffect(() => {
		const element = host.current;
		if (!element) return void 0;
		const guard = createFocusGuard(element.ownerDocument, latest);
		element.append(guard);
		return () => guard.remove();
	}, [latest]);
	return /* @__PURE__ */ jsx("span", { ref: host });
}
/** A container viewport for toasts. Renders a `<div>`. */
function ToastViewport(componentProps) {
	const { children, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { store, viewport, setViewport, prevFocusElement, setPrevFocusElement, restoreFocus } = useToastRuntime("Toast.Viewport");
	const toasts = useToastValue(store, (state) => state.toasts);
	const focused = useToastValue(store, (state) => state.focused);
	const expanded = useToastValue(store, (state) => state.expanded);
	const isEmpty = toasts.length === 0;
	const frontmostHeight = toasts[0]?.height ?? 0;
	const hasTransitioningToasts = React.useMemo(() => toasts.some((t) => t.transitionStatus === "ending"), [toasts]);
	const interactions = useToastViewportInteractions({
		store,
		element: viewport,
		isEmpty,
		hasEndingToasts: hasTransitioningToasts
	});
	React.useEffect(() => {
		if (!viewport) return void 0;
		const win = viewport.ownerDocument.defaultView;
		if (!win) return void 0;
		const onKeyDown = (event) => {
			if (isEmpty) return;
			if (event.defaultPrevented || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
			if (event.key === "F6" && event.target !== viewport) {
				event.preventDefault();
				const active = deepActiveElement(viewport.ownerDocument);
				if (!(active && composedContains(viewport, active))) setPrevFocusElement(active);
				viewport.focus({ preventScroll: true });
				store.setFocused(true);
			}
		};
		win.addEventListener("keydown", onKeyDown);
		return () => win.removeEventListener("keydown", onKeyDown);
	}, [
		viewport,
		isEmpty,
		store,
		setPrevFocusElement
	]);
	const handleFocusGuard = (event) => {
		if (!viewport) return;
		interactions.ignoreNextFocus();
		if (event.relatedTarget === viewport) toasts[0]?.ref?.current?.focus();
		else restoreFocus();
	};
	const handleKeyDown = (event) => {
		if (event.key === "Tab" && event.shiftKey && event.target === viewport) {
			event.preventDefault();
			restoreFocus();
			store.setFocused(false);
		}
	};
	const defaultProps = {
		tabIndex: -1,
		role: "region",
		"aria-live": "polite",
		"aria-atomic": false,
		"aria-relevant": "additions text",
		"aria-label": "Notifications",
		...interactions.props,
		onKeyDown: handleKeyDown
	};
	const state = { expanded };
	const guarded = !isEmpty && prevFocusElement !== null;
	const element = useRenderElement("div", componentProps, {
		state,
		ref: [ref, setViewport],
		props: [
			defaultProps,
			{ style: { "--toast-frontmost-height": frontmostHeight ? `${frontmostHeight}px` : void 0 } },
			elementProps,
			{ children: /* @__PURE__ */ jsxs(React.Fragment, { children: [
				guarded ? /* @__PURE__ */ jsx(FocusGuard, { onFocus: handleFocusGuard }) : null,
				children,
				guarded ? /* @__PURE__ */ jsx(FocusGuard, { onFocus: handleFocusGuard }) : null
			] }) }
		]
	});
	const highPriority = React.useMemo(() => toasts.filter((t) => t.priority === "high"), [toasts]);
	return /* @__PURE__ */ jsxs(React.Fragment, { children: [
		guarded ? /* @__PURE__ */ jsx(FocusGuard, { onFocus: handleFocusGuard }) : null,
		element,
		!focused && highPriority.length > 0 ? /* @__PURE__ */ jsx("div", {
			style: visuallyHidden,
			children: highPriority.map((toast) => /* @__PURE__ */ jsxs("div", {
				role: "alert",
				"aria-atomic": true,
				children: [/* @__PURE__ */ jsx("div", { children: toast.title }), /* @__PURE__ */ jsx("div", { children: toast.description })]
			}, toast.id))
		}) : null
	] });
}
if (process.env.NODE_ENV !== "production") ToastViewport.displayName = "ToastViewport";
//#endregion
export { ToastViewport };
