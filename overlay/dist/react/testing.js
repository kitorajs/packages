"use client";
import { OverlayProvider, createOverlayRuntime } from "./provider.js";
import { useEffect } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/testing.tsx
/** ARIA role per kind; the mapped type makes a new kind pick its role here. */
const ROLE = {
	dialog: "dialog",
	alertdialog: "alertdialog",
	popover: "dialog",
	panel: "region"
};
/**
* Renders an entry as a plain element: role by kind, `aria-modal`, `aria-busy`,
* `data-overlay-id/kind/surface`, `data-state`. Escape on the popup dismisses
* with `escape`; a press on the backdrop (modal entries) with `outside`. Enter
* and exit complete immediately, so an `act()` flushes a whole open or close.
*/
function TestSurface({ entry, surface, open, onDismiss, onEnterComplete, onExitComplete, contentRef, children }) {
	const opening = entry.status === "opening";
	useEffect(() => {
		if (open && opening) onEnterComplete();
		if (!open) onExitComplete();
	}, [
		open,
		opening,
		onEnterComplete,
		onExitComplete
	]);
	const onKeyDown = (event) => {
		if (event.key !== "Escape") return;
		event.stopPropagation();
		onDismiss("escape");
	};
	const content = {
		ref: contentRef,
		"aria-modal": entry.modal === true ? true : void 0,
		"aria-busy": entry.busy || void 0,
		"aria-label": entry.name ?? void 0,
		tabIndex: -1,
		"data-overlay-id": entry.id,
		"data-overlay-kind": entry.kind,
		"data-overlay-surface": surface,
		"data-state": entry.status
	};
	const role = ROLE[entry.kind];
	return /* @__PURE__ */ jsxs("div", {
		"data-overlay-root": "",
		children: [entry.modal === true ? /* @__PURE__ */ jsx("div", {
			"data-overlay-backdrop": "",
			"aria-hidden": "true",
			onPointerDown: () => onDismiss("outside")
		}) : null, role === "region" ? /* @__PURE__ */ jsx("div", {
			role: "region",
			...content,
			onKeyDown,
			children
		}) : role === "alertdialog" ? /* @__PURE__ */ jsx("div", {
			role: "alertdialog",
			...content,
			onKeyDown,
			children
		}) : /* @__PURE__ */ jsx("div", {
			role: "dialog",
			...content,
			onKeyDown,
			children
		})]
	});
}
/** A fresh runtime + `TestSurface` provider for an app's own tests; no Base UI, no timers, no mocks. */
function createTestStack(options = {}) {
	const runtime = createOverlayRuntime(options);
	const { stack } = runtime;
	const renderer = options.renderer ?? TestSurface;
	const isSettled = () => stack.getSnapshot().every((e) => e.status === "open");
	return {
		runtime,
		stack,
		settled: () => new Promise((resolve) => {
			if (isSettled()) {
				resolve();
				return;
			}
			const off = stack.subscribe(() => {
				if (!isSettled()) return;
				off();
				resolve();
			});
		}),
		wrapper: ({ children }) => /* @__PURE__ */ jsx(OverlayProvider, {
			renderer,
			runtime,
			children
		})
	};
}
//#endregion
export { TestSurface, createTestStack };
