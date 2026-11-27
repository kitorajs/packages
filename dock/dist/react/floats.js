"use client";
import { groupsUnder } from "../core/outline.js";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { jsx, jsxs } from "react/jsx-runtime";
import { Desktop, Window, WindowsProvider, useWindowsContext } from "@kitora/windows";
//#region src/react/floats.tsx
/** Attribute on the float desktop (the layer over the dock that holds floating windows). */
const FLOATS_ATTR = "data-dock-floats";
/** Attribute on a float's content root, valued with the float id. */
const FLOAT_ATTR = "data-dock-float";
/** Elements a docking drop can land on (what `overFromElement` resolves). */
const DOCK_TARGET_SELECTOR = "[data-dock-tab], [data-dock-border-tab], [data-dock-strip-tail], [data-dock-group-body], [data-dock-border-drop]";
/** The window attribute the windows kit puts on every frame. */
const WINDOW_ID_ATTR = "data-window-id";
/** The window title of a float: its groups' active panels, or a fallback. */
function floatTitle(layout, float) {
	const titles = groupsUnder(layout, float.root).flatMap((g) => g.active ? [layout.panels[g.active]?.title ?? g.active] : []);
	return titles.length > 0 ? titles.join(" · ") : "Floating panels";
}
/** Lets windows take the pointer inside a desktop that does not (the desktop covers the whole dock). */
const FLOAT_LAYER_CSS = `[${FLOATS_ATTR}] [${WINDOW_ID_ATTR}] { pointer-events: auto; }`;
/** The desktop over the dock and one window per in-page float. Renders nothing when there are none. */
function FloatLayer(props) {
	if (props.floats.length === 0) return null;
	return /* @__PURE__ */ jsxs(WindowsProvider, {
		chrome: props.chrome,
		mobile: null,
		children: [
			/* @__PURE__ */ jsx("style", {
				href: "kitora-dock-floats",
				precedence: "default",
				children: FLOAT_LAYER_CSS
			}),
			/* @__PURE__ */ jsx(Desktop, {
				[FLOATS_ATTR]: "",
				attach: { moveModifier: null },
				style: {
					position: "absolute",
					inset: 0,
					pointerEvents: "none"
				},
				children: props.floats.map(([id, float]) => /* @__PURE__ */ jsx(FloatWindow, {
					id,
					float,
					...props
				}, id))
			}),
			/* @__PURE__ */ jsx(TitleBarHandover, { ...props })
		]
	});
}
function FloatWindow({ id, float, layout, renderTree, onBounds, onClose }) {
	return /* @__PURE__ */ jsx(Window, {
		id,
		title: floatTitle(layout, float),
		defaultRect: float.bounds,
		onRectChange: (rect) => onBounds(id, rect),
		onOpenChange: (open) => open ? void 0 : onClose(id),
		children: /* @__PURE__ */ jsx("div", {
			[FLOAT_ATTR]: id,
			style: {
				display: "flex",
				width: "100%",
				height: "100%",
				minWidth: 0,
				minHeight: 0
			},
			children: renderTree(float.root)
		})
	});
}
/** DK57: Shift + title-bar drag of a float's window docks it where the pointer is (see the file header). */
function TitleBarHandover({ floats, resolveFloat, showDrop, commit }) {
	const { binding } = useWindowsContext();
	const latest = useRef({
		floats,
		resolveFloat,
		showDrop,
		commit
	});
	latest.current = {
		floats,
		resolveFloat,
		showDrop,
		commit
	};
	useEffect(() => {
		if (!binding) return;
		const doc = binding.element.ownerDocument;
		let pending = null;
		const clear = () => {
			if (pending) latest.current.showDrop(null);
			pending = null;
		};
		const onMove = (e) => {
			const gesture = binding.gesture();
			const { floats: list } = latest.current;
			if (!gesture || gesture.kind !== "move" || !list.some(([id]) => id === gesture.id) || !e.shiftKey) return clear();
			const frame = Array.from(binding.element.querySelectorAll(`[${WINDOW_ID_ATTR}]`)).find((el) => el.getAttribute(WINDOW_ID_ATTR) === gesture.id);
			const under = doc.elementsFromPoint(e.clientX, e.clientY).find((el) => !frame?.contains(el) && el.closest(DOCK_TARGET_SELECTOR) !== null) ?? null;
			pending = latest.current.resolveFloat(gesture.id, under, {
				x: e.clientX,
				y: e.clientY
			});
			latest.current.showDrop(pending);
		};
		const onUp = () => {
			const drop = pending;
			clear();
			if (drop) latest.current.commit(drop);
		};
		doc.addEventListener("pointermove", onMove, true);
		doc.addEventListener("pointerup", onUp, true);
		doc.addEventListener("pointercancel", clear, true);
		return () => {
			doc.removeEventListener("pointermove", onMove, true);
			doc.removeEventListener("pointerup", onUp, true);
			doc.removeEventListener("pointercancel", clear, true);
		};
	}, [binding]);
	return null;
}
/** Every popout with a live window: its tree portaled into the window's container (DK61). */
function PopoutPortals({ floats, windows, renderTree }) {
	return floats.map(([id, float]) => {
		const win = windows.get(id);
		if (!win) return null;
		return createPortal(/* @__PURE__ */ jsx("div", {
			[FLOAT_ATTR]: id,
			"data-dock": "",
			"data-dock-popout": "",
			style: {
				display: "flex",
				width: "100%",
				height: "100%",
				minWidth: 0,
				minHeight: 0
			},
			children: renderTree(float.root)
		}), win.container, id);
	});
}
//#endregion
export { FLOATS_ATTR, FLOAT_ATTR, FloatLayer, PopoutPortals, floatTitle };
