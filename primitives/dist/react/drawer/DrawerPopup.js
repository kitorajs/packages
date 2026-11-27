"use client";
import { DRAWER_CONTENT_ATTRIBUTE, registerSwipeCssProperties } from "../../dom/swipe.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { transitionStatusMapping } from "../transition-status.js";
import { useStableCallback } from "../useStableCallback.js";
import { useDialogPortalContext, useDialogRootContext } from "../dialog/context.js";
import { popupStateMapping } from "../state-mappings.js";
import { transitionStatusOf, usePopupElement } from "../dialog/parts.js";
import { DrawerViewportContext, useDrawerRootContext } from "./context.js";
import { useDrawerSnapPoints } from "./useDrawerSnapPoints.js";
import * as React from "react";
//#region src/react/drawer/DrawerPopup.tsx
const drawerPopupMapping = {
	...popupStateMapping,
	...transitionStatusMapping,
	expanded: (value) => value ? { "data-expanded": "" } : null,
	nestedDrawerOpen: (value) => value ? { "data-nested-drawer-open": "" } : null,
	nestedDrawerSwiping: (value) => value ? { "data-nested-drawer-swiping": "" } : null,
	swipeDirection: (value) => value ? { "data-swipe-direction": value } : null,
	swiping: (value) => value ? { "data-swiping": "" } : null
};
/** The popup's drag styles from the gesture's snapshot: the two movement variables always, a frozen transform while swiping. */
function dragStylesOf(s) {
	if (!s.swiping && s.offset.x === s.initial.x && s.offset.y === s.initial.y && !s.dismissed) return {
		"--drawer-swipe-movement-x": "0px",
		"--drawer-swipe-movement-y": "0px"
	};
	return {
		transition: s.swiping ? "none" : void 0,
		transform: s.swiping ? `translateX(${s.offset.x}px) translateY(${s.offset.y}px) scale(${s.initial.scale})` : void 0,
		"--drawer-swipe-movement-x": `${s.offset.x - s.initial.x}px`,
		"--drawer-swipe-movement-y": `${s.offset.y - s.initial.y}px`
	};
}
/** A container for the drawer contents. Renders a `<div>`. */
function DrawerPopup(componentProps) {
	const dialog = useDialogRootContext("Drawer.Popup");
	const drawer = useDrawerRootContext("Drawer.Popup");
	const viewport = React.useContext(DrawerViewportContext);
	const snap = useDrawerSnapPoints("Drawer.Popup");
	const { open, mounted, popupEl, nested, nestedOpenDrawerCount } = dialog;
	const { swipeDirection, snapPoints, activeSnapPoint, frontmostHeight, hasNestedDrawer, nestedSwiping, nestedSwipeProgressStore, onPopupHeightChange, notifyParentFrontmostHeight, notifyParentHasNestedDrawer } = drawer;
	const nestedDrawerOpen = nestedOpenDrawerCount > 0;
	const swiping = viewport?.swiping ?? false;
	const [popupHeight, setPopupHeight] = React.useState(0);
	const popupHeightRef = React.useRef(0);
	const measure = useStableCallback(() => {
		if (!popupEl) return;
		const offsetHeight = popupEl.offsetHeight;
		if (popupHeightRef.current > 0 && frontmostHeight > popupHeightRef.current && offsetHeight > popupHeightRef.current) return;
		if (popupHeightRef.current > 0 && hasNestedDrawer) {
			setPopupHeight(popupHeightRef.current);
			onPopupHeightChange(popupHeightRef.current);
			return;
		}
		if (offsetHeight === popupHeightRef.current) return;
		popupHeightRef.current = offsetHeight;
		setPopupHeight(offsetHeight);
		onPopupHeightChange(offsetHeight);
	});
	useIsoLayoutEffect(() => {
		if (!mounted) {
			popupHeightRef.current = 0;
			setPopupHeight(0);
			onPopupHeightChange(0);
			return;
		}
		if (!popupEl) return void 0;
		registerSwipeCssProperties();
		measure();
		if (typeof ResizeObserver !== "function") return void 0;
		const observer = new ResizeObserver(measure);
		observer.observe(popupEl);
		return () => observer.disconnect();
	}, [
		measure,
		mounted,
		nestedDrawerOpen,
		popupEl,
		onPopupHeightChange
	]);
	useIsoLayoutEffect(() => {
		if (!popupEl) return void 0;
		const sync = () => {
			const progress = nestedSwipeProgressStore.getSnapshot();
			popupEl.style.setProperty("--drawer-swipe-progress", progress > 0 ? `${progress}` : "0");
		};
		sync();
		const unsubscribe = nestedSwipeProgressStore.subscribe(sync);
		return () => {
			unsubscribe();
			popupEl.style.setProperty("--drawer-swipe-progress", "0");
		};
	}, [nestedSwipeProgressStore, popupEl]);
	React.useEffect(() => {
		if (!open) return void 0;
		notifyParentFrontmostHeight?.(frontmostHeight);
		return () => notifyParentFrontmostHeight?.(0);
	}, [
		frontmostHeight,
		open,
		notifyParentFrontmostHeight
	]);
	const present = open || transitionStatusOf(dialog) === "ending";
	React.useEffect(() => {
		if (!notifyParentHasNestedDrawer) return void 0;
		notifyParentHasNestedDrawer(present);
		return () => notifyParentHasNestedDrawer(false);
	}, [notifyParentHasNestedDrawer, present]);
	const state = {
		open,
		nested,
		transitionStatus: transitionStatusOf(dialog),
		expanded: activeSnapPoint === 1,
		nestedDrawerOpen,
		nestedDrawerSwiping: nestedSwiping,
		swipeDirection,
		swiping
	};
	const applySnapPoints = Boolean(snapPoints && snapPoints.length > 0) && (swipeDirection === "down" || swipeDirection === "up");
	const offset = applySnapPoints && snap.activeSnapPointOffset !== null ? swipeDirection === "up" ? -snap.activeSnapPointOffset : snap.activeSnapPointOffset : null;
	let drag = viewport ? dragStylesOf(viewport.snapshot) : {};
	if (applySnapPoints && swipeDirection === "down") {
		const base = snap.activeSnapPointOffset ?? 0;
		const movement = Number.parseFloat(String(drag["--drawer-swipe-movement-y"] ?? 0));
		const next = Number.isFinite(movement) ? base + movement : base;
		if (swiping && next < 0 && Number.isFinite(movement)) {
			const damped = -Math.sqrt(Math.abs(next));
			drag = {
				...drag,
				transform: void 0,
				"--drawer-swipe-movement-y": `${damped - base}px`
			};
		} else drag = {
			...drag,
			transform: void 0
		};
	}
	const strength = viewport?.swipeStrength;
	const useAutoHeight = !hasNestedDrawer && state.transitionStatus !== "ending";
	const heightVariable = popupHeight && !useAutoHeight ? `${popupHeight}px` : void 0;
	return usePopupElement("Drawer.Popup", componentProps, {
		state,
		stateAttributesMapping: drawerPopupMapping,
		popupByDefault: true,
		props: { style: {
			...drag,
			"--drawer-swipe-progress": "0",
			"--nested-drawers": nestedOpenDrawerCount,
			"--drawer-height": heightVariable,
			"--drawer-frontmost-height": frontmostHeight ? `${frontmostHeight}px` : void 0,
			"--drawer-snap-point-offset": typeof offset === "number" ? `${offset}px` : "0px",
			"--drawer-swipe-strength": typeof strength === "number" && Number.isFinite(strength) && strength > 0 ? `${strength}` : "1"
		} }
	});
}
if (process.env.NODE_ENV !== "production") DrawerPopup.displayName = "DrawerPopup";
const backdropMapping = {
	...popupStateMapping,
	...transitionStatusMapping
};
/** An overlay displayed beneath the popup; `--drawer-swipe-progress` (0 to 1) follows the swipe. Renders a `<div>`. */
function DrawerBackdrop(componentProps) {
	const { forceRender = false, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const dialog = useDialogRootContext("Drawer.Backdrop");
	const state = {
		open: dialog.open,
		transitionStatus: transitionStatusOf(dialog)
	};
	return useRenderElement("div", componentProps, {
		state,
		ref: [ref, dialog.backdropRef],
		stateAttributesMapping: backdropMapping,
		props: [{
			role: "presentation",
			hidden: !dialog.mounted,
			style: {
				pointerEvents: dialog.open ? void 0 : "none",
				userSelect: "none",
				WebkitUserSelect: "none",
				"--drawer-swipe-progress": "0",
				"--drawer-swipe-strength": "1"
			}
		}, elementProps],
		enabled: forceRender || !dialog.nested
	});
}
if (process.env.NODE_ENV !== "production") DrawerBackdrop.displayName = "DrawerBackdrop";
/** The drawer's scrolling content: a mouse press that starts here never swipes the drawer. Renders a `<div>`. */
function DrawerContent(componentProps) {
	const { ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	useDialogRootContext("Drawer.Content");
	useDialogPortalContext("Drawer.Content");
	return useRenderElement("div", componentProps, {
		ref,
		props: [{ [DRAWER_CONTENT_ATTRIBUTE]: "" }, elementProps]
	});
}
if (process.env.NODE_ENV !== "production") DrawerContent.displayName = "DrawerContent";
//#endregion
export { DrawerBackdrop, DrawerContent, DrawerPopup };
