"use client";
import { createPopupResizer } from "../../dom/popup-resize.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { useMergedRefs } from "../useMergedRefs.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useDirection } from "../direction.js";
import { useId as useId$1 } from "../useId.js";
import { popupMapping, startingStyle } from "../popup/mappings.js";
import { PositionerContext, usePositioner, usePositionerContext } from "../popup/positioner.js";
import { useArrow } from "../popup/arrow.js";
import { usePopupBackdrop } from "../popup/backdrop.js";
import { PopupPortalImpl } from "../popup/portal.js";
import { NavigationMenuPositionedContext, useNavigationMenuRootContext } from "./context.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/navigation-menu/popup-parts.tsx
/** Moves the popup into the page's body (or `container`) while a panel is open, or always with `keepMounted`. Renders a `<div>`. */
function NavigationMenuPortal(props) {
	const root = useNavigationMenuRootContext("NavigationMenu.Portal");
	return /* @__PURE__ */ jsx(PopupPortalImpl, {
		root: root.popup,
		props,
		preserveTabOrder: false
	});
}
if (process.env.NODE_ENV !== "production") NavigationMenuPortal.displayName = "NavigationMenuPortal";
/** Positions the navigation menu against the currently active trigger. Renders a `<div>`. */
function NavigationMenuPositioner(props) {
	const root = useNavigationMenuRootContext("NavigationMenu.Positioner");
	const { popup } = root;
	const merged = {
		adaptiveOrigin: true,
		collisionAvoidance: root.nested ? { fallbackAxisSide: "end" } : { fallbackAxisSide: "none" },
		...props
	};
	const { element, context } = usePositioner({
		root: popup,
		props: merged,
		defaultSide: "bottom",
		inert: !popup.open
	});
	const { setInstantOverride, positionerElement, open } = popup;
	useIsoLayoutEffect(() => {
		if (!open || !positionerElement) return void 0;
		const win = positionerElement.ownerDocument.defaultView;
		if (!win) return void 0;
		let timer;
		const onResize = () => {
			setInstantOverride(true);
			clearTimeout(timer);
			timer = setTimeout(() => setInstantOverride(false), 100);
		};
		win.addEventListener("resize", onResize);
		return () => {
			win.removeEventListener("resize", onResize);
			clearTimeout(timer);
			setInstantOverride(false);
		};
	}, [
		open,
		positionerElement,
		setInstantOverride
	]);
	return /* @__PURE__ */ jsx(PositionerContext.Provider, {
		value: context,
		children: /* @__PURE__ */ jsx(NavigationMenuPositionedContext.Provider, {
			value: true,
			children: element
		})
	});
}
if (process.env.NODE_ENV !== "production") NavigationMenuPositioner.displayName = "NavigationMenuPositioner";
/** A container for the navigation menu contents. Renders a `<nav>`. */
function NavigationMenuPopup(componentProps) {
	const { id: idProp, ref, ...rest } = componentProps;
	const root = useNavigationMenuRootContext("NavigationMenu.Popup");
	const { popup } = root;
	const positioner = usePositionerContext("NavigationMenu.Popup");
	const rtl = useDirection() === "rtl";
	const id = idProp ?? popup.popupId;
	const resizer = React.useRef(null);
	resizer.current ??= createPopupResizer();
	const { popupElement, positionerElement, mounted } = popup;
	const { side } = positioner;
	const [windowSize, setWindowSize] = React.useState(0);
	useIsoLayoutEffect(() => {
		if (!positionerElement) return void 0;
		const win = positionerElement.ownerDocument.defaultView;
		if (!win) return void 0;
		let frame = 0;
		const onResize = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => setWindowSize((count) => count + 1));
		};
		win.addEventListener("resize", onResize);
		return () => {
			cancelAnimationFrame(frame);
			win.removeEventListener("resize", onResize);
		};
	}, [positionerElement]);
	useIsoLayoutEffect(() => {
		const current = resizer.current;
		if (!current) return void 0;
		if (!mounted) {
			current.reset();
			return;
		}
		if (!popup.open || !popupElement || !positionerElement) return void 0;
		return current.run({
			popup: popupElement,
			positioner: positionerElement
		}, {
			side,
			rtl
		});
	}, [
		root.value,
		root.contentVersion,
		windowSize,
		popup.open,
		mounted,
		popupElement,
		positionerElement,
		side,
		rtl
	]);
	const physicalLeft = side === "left" || side === (rtl ? "inline-end" : "inline-start");
	const pinned = side === "top" || side === (rtl ? "inline-end" : "inline-start") ? {
		position: "absolute",
		[side === "top" ? "bottom" : "top"]: 0,
		[physicalLeft ? "right" : "left"]: 0
	} : {};
	const state = {
		open: popup.open,
		transitionStatus: popup.transitionStatus,
		side: positioner.side,
		align: positioner.align,
		anchorHidden: positioner.anchorHidden
	};
	return useRenderElement("nav", componentProps, {
		state,
		ref: [
			ref,
			popup.presence.ref,
			popup.setPopupElement
		],
		props: [
			{
				id,
				tabIndex: -1,
				style: pinned
			},
			startingStyle(popup.transitionStatus),
			omitRenderProps(rest)
		],
		stateAttributesMapping: popupMapping
	});
}
if (process.env.NODE_ENV !== "production") NavigationMenuPopup.displayName = "NavigationMenuPopup";
/**
* The clipping viewport of the navigation menu's current content: the contents of the items render into it. Put it in the `Popup`; without a
* `Positioner` around it it sits where you place it (under the list), and the popup's own presence, hover and size move onto it. Renders a `<div>`.
*/
function NavigationMenuViewport(componentProps) {
	const { id: idProp, children, ref, ...rest } = componentProps;
	const root = useNavigationMenuRootContext("NavigationMenu.Viewport");
	const positioned = React.useContext(NavigationMenuPositionedContext);
	const id = useId$1(idProp);
	const { setViewportElement, setViewportTargetElement, popup } = root;
	const targetRef = useMergedRefs(setViewportTargetElement, popup.presence.ref);
	return useRenderElement("div", componentProps, {
		ref: [ref, setViewportElement],
		props: [{
			id,
			children: positioned ? children : /* @__PURE__ */ jsx("div", {
				ref: targetRef,
				children
			})
		}, omitRenderProps(rest)]
	});
}
if (process.env.NODE_ENV !== "production") NavigationMenuViewport.displayName = "NavigationMenuViewport";
/** A backdrop for the navigation menu popup. Renders a `<div>`. */
function NavigationMenuBackdrop(props) {
	return usePopupBackdrop(useNavigationMenuRootContext("NavigationMenu.Backdrop").popup, props);
}
if (process.env.NODE_ENV !== "production") NavigationMenuBackdrop.displayName = "NavigationMenuBackdrop";
/** Displays an element pointing toward the navigation menu's current anchor. Renders a `<div>`. */
function NavigationMenuArrow(props) {
	return useArrow("NavigationMenu.Arrow", useNavigationMenuRootContext("NavigationMenu.Arrow").popup, props);
}
if (process.env.NODE_ENV !== "production") NavigationMenuArrow.displayName = "NavigationMenuArrow";
//#endregion
export { NavigationMenuArrow, NavigationMenuBackdrop, NavigationMenuPopup, NavigationMenuPortal, NavigationMenuPositioner, NavigationMenuViewport };
