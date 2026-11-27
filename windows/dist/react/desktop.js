"use client";
import { WINDOW_ATTR } from "../dom/attrs.js";
import { attachDesktop } from "../dom/desktop.js";
import { useIsomorphicLayoutEffect, useWindowsContext } from "./context.js";
import { WindowFrame } from "./window.js";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { layerZIndex } from "@kitora/overlay";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/desktop.tsx
/** The desktop element. Give it a size; it is the positioning context of every window in it. */
function Desktop({ attach, insets, children, style, ...rest }) {
	const ctx = useWindowsContext();
	const { manager, setBinding, content } = ctx;
	const ref = useRef(null);
	const [options] = useState(() => attach);
	useIsomorphicLayoutEffect(() => {
		const el = ref.current;
		if (!el) return;
		const binding = attachDesktop(manager, el, options);
		setBinding(binding);
		return () => {
			binding.destroy();
			setBinding(null);
		};
	}, [
		manager,
		options,
		setBinding
	]);
	const { top = 0, right = 0, bottom = 0, left = 0 } = insets ?? {};
	const controlled = insets !== void 0;
	useIsomorphicLayoutEffect(() => {
		if (controlled) manager.setBounds(manager.getSnapshot().bounds, {
			top,
			right,
			bottom,
			left
		});
	}, [
		manager,
		controlled,
		top,
		right,
		bottom,
		left
	]);
	useEffect(() => {
		const el = ref.current;
		const view = el?.ownerDocument.defaultView;
		if (!el || !view) return;
		let timer = null;
		const onBlur = () => {
			timer = setTimeout(() => {
				const active = el.ownerDocument.activeElement;
				if (!(active instanceof HTMLIFrameElement) || !el.contains(active)) return;
				const id = active.closest(`[${WINDOW_ATTR}]`)?.getAttribute(WINDOW_ATTR);
				if (id && manager.getSnapshot().focused !== id) manager.focus(id);
			});
		};
		view.addEventListener("blur", onBlur);
		return () => {
			view.removeEventListener("blur", onBlur);
			if (timer !== null) clearTimeout(timer);
		};
	}, [manager]);
	return /* @__PURE__ */ jsxs("div", {
		...rest,
		ref,
		"data-windows-desktop": "",
		"data-windows-chrome": ctx.chrome.name,
		style: {
			position: "relative",
			zIndex: layerZIndex("windows"),
			isolation: "isolate",
			...style
		},
		children: [
			/* @__PURE__ */ jsx(ModalScrim, {}),
			children,
			content.map((entry) => /* @__PURE__ */ jsx(WindowFrame, {
				id: entry.id,
				chrome: entry.chrome,
				className: entry.className,
				children: entry.node
			}, entry.id))
		]
	});
}
/** Marks the scrim behind an app-modal window, for the stylesheet and tests. */
const MODAL_SCRIM_ATTR = "data-window-modal-scrim";
/**
* The scrim behind an app-modal window (W58): covers the desktop at the modal's
* own z-index and comes before every window in the DOM, so it paints above the
* windows it blocks and below the modal. A press on it goes back to the modal.
* Reads one window's snapshot (reused by the core while unchanged), so only this
* element re-renders.
*/
function ModalScrim() {
	const { manager } = useWindowsContext();
	const read = useCallback(() => topModal(manager.getSnapshot().windows), [manager]);
	const modal = useSyncExternalStore(manager.subscribe, read, () => null);
	if (modal?.z == null) return null;
	const { id } = modal;
	return /* @__PURE__ */ jsx("div", {
		[MODAL_SCRIM_ATTR]: "",
		"aria-hidden": "true",
		onPointerDown: (event) => {
			event.preventDefault();
			manager.focus(id);
		},
		style: {
			position: "absolute",
			inset: 0,
			zIndex: modal.z,
			background: "var(--wk-modal-scrim, rgb(0 0 0 / 0.18))"
		}
	});
}
/** The top shown app-modal window, or null. */
function topModal(windows) {
	let best = null;
	for (const w of windows) if (w.modal === "app" && w.z !== null && (best?.z == null || w.z > best.z)) best = w;
	return best;
}
//#endregion
export { Desktop, MODAL_SCRIM_ATTR };
