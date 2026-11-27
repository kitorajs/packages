"use client";
import { placePopup } from "../core/placement.js";
import { POPUP_TREE_ATTR, anchorRect, insidePopupTree } from "../dom/popup-dom.js";
import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePortalTarget } from "@kitora/primitives/react";
import { isPersistentTarget, layerZIndex } from "@kitora/overlay";
import { jsx } from "react/jsx-runtime";
//#region src/react/popup.tsx
const PopupTreeContext = /* @__PURE__ */ createContext(null);
/** See the file header. Renders nothing while closed. */
function Popup({ open, anchor, placement = "bottom-start", matchWidth = false, onOutside, positioner = placePopup, className, style, children }) {
	const parentTree = useContext(PopupTreeContext);
	const ownTree = useId();
	const tree = parentTree ?? ownTree;
	const ref = useRef(null);
	const [pos, setPos] = useState(null);
	const latestOutside = useRef(onOutside);
	latestOutside.current = onOutside;
	const { container, props: scopeProps } = usePortalTarget({ fixed: true });
	useLayoutEffect(() => {
		if (!open || !anchor) {
			setPos(null);
			return;
		}
		let frame = 0;
		const update = () => {
			const el = ref.current;
			if (!el) return;
			const a = anchorRect(anchor);
			const placed = positioner({
				anchor: a,
				width: el.offsetWidth,
				height: el.scrollHeight,
				viewportWidth: window.innerWidth,
				viewportHeight: window.innerHeight,
				placement
			});
			setPos((prev) => prev && prev.top === placed.top && prev.left === placed.left && prev.maxHeight === placed.maxHeight ? prev : {
				...placed,
				minWidth: matchWidth ? a.width : void 0
			});
		};
		const schedule = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(update);
		};
		update();
		const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
		if (ref.current) resize?.observe(ref.current);
		if (anchor instanceof Element) resize?.observe(anchor);
		window.addEventListener("scroll", schedule, true);
		window.addEventListener("resize", schedule);
		return () => {
			cancelAnimationFrame(frame);
			resize?.disconnect();
			window.removeEventListener("scroll", schedule, true);
			window.removeEventListener("resize", schedule);
		};
	}, [
		open,
		anchor,
		placement,
		matchWidth,
		positioner
	]);
	useEffect(() => {
		if (!open) return void 0;
		const onDown = (event) => {
			const target = event.target;
			if (insidePopupTree(target, tree) || isPersistentTarget(target)) return;
			if (anchor instanceof Element && target instanceof Node && anchor.contains(target)) return;
			latestOutside.current?.();
		};
		document.addEventListener("pointerdown", onDown, true);
		return () => document.removeEventListener("pointerdown", onDown, true);
	}, [
		open,
		tree,
		anchor
	]);
	if (!open || container === null) return null;
	const placed = pos ? {
		top: pos.top,
		left: pos.left,
		maxHeight: pos.maxHeight,
		minWidth: pos.minWidth
	} : {
		top: 0,
		left: -9999,
		opacity: 0
	};
	return createPortal(/* @__PURE__ */ jsx(PopupTreeContext.Provider, {
		value: tree,
		children: /* @__PURE__ */ jsx("div", {
			ref,
			[POPUP_TREE_ATTR]: tree,
			"data-collections-popup": "",
			...scopeProps,
			className: [scopeProps.className, className].filter(Boolean).join(" ") || void 0,
			style: {
				...scopeProps.style,
				position: "fixed",
				zIndex: layerZIndex("overlay"),
				...placed,
				...style
			},
			children
		})
	}), container);
}
/** The popup tree id of the nearest popup (for a component that opens its own popup and must count as inside). */
function usePopupTree() {
	return useContext(PopupTreeContext);
}
/**
* The paint-band z-index of the overlay layer. A popup another engine renders (the menus run on `@kitora/primitives`' `Menu` parts) puts
* it on its positioner so it stacks with every other Kitora overlay, as this file's `Popup` does.
*/
function overlayZIndex() {
	return layerZIndex("overlay");
}
//#endregion
export { Popup, overlayZIndex, usePopupTree };
