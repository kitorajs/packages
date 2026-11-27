"use client";
import { swipeDisplacement } from "../../core/swipe.js";
import { oppositeSwipeDirection, shouldOpenOnRelease, swipeOpenPosition, swipeOpenThreshold } from "../../core/swipe-area.js";
import { bindSwipe, createSwipeGesture, elementTransform, registerSwipeCssProperties } from "../../dom/swipe.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useDialogRootContext } from "../dialog/context.js";
import { popupStateMapping } from "../state-mappings.js";
import { useDrawerRootContext } from "./context.js";
import { useDrawerProviderStore } from "./provider.js";
import * as React from "react";
//#region src/react/drawer/DrawerSwipeArea.tsx
const swipeAreaMapping = {
	open: popupStateMapping.open,
	swiping: (value) => value ? { "data-swiping": "" } : null,
	swipeDirection: (value) => value ? { "data-swipe-direction": value } : null,
	disabled: (value) => value ? { "data-disabled": "" } : null
};
const SWIPING_ATTRIBUTE = "data-swiping";
const PROGRESS_VARIABLE = "--drawer-swipe-progress";
const HEIGHT_VARIABLE = "--drawer-height";
const MOVEMENT_X = "--drawer-swipe-movement-x";
const MOVEMENT_Y = "--drawer-swipe-movement-y";
/** The touch action that lets the page scroll along the swipe's cross axis: a left or right swipe leaves vertical panning, an up or down one horizontal. */
function touchActionFor(direction) {
	return direction === "left" || direction === "right" ? "pan-y" : "pan-x";
}
/** An invisible area that listens for swipe gestures to open the drawer. Renders a `<div>`. */
function DrawerSwipeArea(componentProps) {
	const { disabled = false, swipeDirection: swipeDirectionProp, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const dialog = useDialogRootContext("Drawer.SwipeArea");
	const drawer = useDrawerRootContext("Drawer.SwipeArea");
	const providerStore = useDrawerProviderStore();
	const visual = drawer.indent ? providerStore?.visual : void 0;
	const { open } = dialog;
	const [swipeActive, setSwipeActive] = React.useState(false);
	const [element, setElement] = React.useState(null);
	const openDirection = swipeDirectionProp ?? oppositeSwipeDirection(drawer.swipeDirection);
	const dismissDirection = oppositeSwipeDirection(openDirection);
	const enabled = !disabled && (!open || swipeActive);
	const latest = React.useRef({
		dialog,
		drawer,
		visual,
		openDirection,
		dismissDirection,
		enabled,
		disabled,
		element
	});
	useIsoLayoutEffect(() => {
		latest.current = {
			dialog,
			drawer,
			visual,
			openDirection,
			dismissDirection,
			enabled,
			disabled,
			element
		};
	});
	const gestureRef = React.useRef(null);
	const resetStylesRef = React.useRef(() => {});
	const settleRef = React.useRef(() => {});
	if (gestureRef.current === null) {
		const read = () => latest.current;
		let startEvent = null;
		let openedBySwipe = false;
		let closedOffset = null;
		let appliedStyles = false;
		let popupTransition = null;
		let displacement = 0;
		let timer;
		const popupSize = () => {
			const { dialog: d, dismissDirection: dismiss } = read();
			const popup = d.popupEl;
			if (!popup) return null;
			const size = dismiss === "left" || dismiss === "right" ? popup.offsetWidth : popup.offsetHeight;
			return size > 0 ? size : null;
		};
		const resolveClosedOffset = () => {
			const size = popupSize();
			const popup = read().dialog.popupEl;
			if (size === null || !popup) return size;
			const horizontal = read().dismissDirection === "left" || read().dismissDirection === "right";
			const transform = elementTransform(popup);
			const along = horizontal ? transform.x : transform.y;
			return Number.isFinite(along) && Math.abs(along) > .5 ? Math.min(size, Math.abs(along)) : size;
		};
		const suspendDismiss = () => {
			clearTimeout(timer);
			read().dialog.outsidePressSuspended.current = true;
		};
		const resumeDismiss = () => {
			clearTimeout(timer);
			const flag = read().dialog.outsidePressSuspended;
			timer = setTimeout(() => {
				flag.current = false;
			}, 0);
		};
		const applyMovement = () => {
			const { dialog: d, drawer: dr, visual: store, dismissDirection: dismiss } = read();
			const popup = d.popupEl;
			if (!popup || !d.open || !d.mounted) return;
			registerSwipeCssProperties();
			if (closedOffset === null) closedOffset = resolveClosedOffset();
			const offset = closedOffset;
			if (offset === null || !Number.isFinite(offset) || offset <= 0) return;
			const position = swipeOpenPosition({
				displacement,
				closedOffset: offset,
				dismissDirection: dismiss
			});
			popup.style.setProperty(MOVEMENT_X, `${position.movementX}px`);
			popup.style.setProperty(MOVEMENT_Y, `${position.movementY}px`);
			popup.setAttribute(SWIPING_ATTRIBUTE, "");
			if (popupTransition === null) popupTransition = popup.style.transition;
			popup.style.transition = "none";
			const backdrop = d.backdropRef.current;
			if (backdrop) {
				backdrop.setAttribute(SWIPING_ATTRIBUTE, "");
				backdrop.style.setProperty(PROGRESS_VARIABLE, `${position.backdropProgress}`);
				if (position.openProgress > 0 && dr.frontmostHeight > 0) backdrop.style.setProperty(HEIGHT_VARIABLE, `${dr.frontmostHeight}px`);
				else backdrop.style.removeProperty(HEIGHT_VARIABLE);
			}
			store?.set({
				swipeProgress: position.openProgress,
				frontmostHeight: position.openProgress > 0 ? dr.frontmostHeight : 0
			});
			appliedStyles = true;
		};
		const clearStyles = () => {
			const { dialog: d, visual: store } = read();
			const popup = d.popupEl;
			if (popup && appliedStyles) {
				popup.style.removeProperty(MOVEMENT_X);
				popup.style.removeProperty(MOVEMENT_Y);
				popup.removeAttribute(SWIPING_ATTRIBUTE);
			}
			if (popup && popupTransition !== null) {
				popup.style.transition = popupTransition;
				popupTransition = null;
			}
			const backdrop = d.backdropRef.current;
			if (backdrop) {
				backdrop.removeAttribute(SWIPING_ATTRIBUTE);
				backdrop.style.setProperty(PROGRESS_VARIABLE, "0");
				backdrop.style.removeProperty(HEIGHT_VARIABLE);
			}
			store?.set({
				swipeProgress: 0,
				frontmostHeight: 0
			});
			appliedStyles = false;
		};
		const resetInteraction = () => {
			startEvent = null;
			openedBySwipe = false;
			closedOffset = null;
			setSwipeActive(false);
		};
		const finish = () => {
			resetInteraction();
			resumeDismiss();
			displacement = 0;
			clearStyles();
		};
		resetStylesRef.current = () => {
			displacement = 0;
			clearStyles();
			resetInteraction();
		};
		settleRef.current = () => {
			clearTimeout(timer);
			read().dialog.outsidePressSuspended.current = false;
		};
		const openDrawer = (event) => {
			const d = read().dialog;
			if (d.open) return;
			openedBySwipe = true;
			d.setOpen(true, "swipe", event, read().element ?? void 0);
		};
		const closeDrawer = (event) => {
			const d = read().dialog;
			if (!d.open) return;
			d.setOpen(false, "swipe", event);
		};
		gestureRef.current = createSwipeGesture({
			element: () => read().element,
			enabled: () => read().enabled,
			directions: () => [read().openDirection],
			onSwipeStart: (event) => {
				suspendDismiss();
				startEvent = event;
				openedBySwipe = false;
				setSwipeActive(true);
				displacement = 0;
			},
			onProgress: (_progress, details) => {
				if (!details || !startEvent) return;
				const { openDirection: direction } = read();
				displacement = swipeDisplacement(direction, details.deltaX, details.deltaY);
				if (details.direction !== direction) return;
				if (displacement < 1 && !openedBySwipe) return;
				if (!openedBySwipe) openDrawer(startEvent);
				applyMovement();
			},
			onRelease: (info) => {
				const { openDirection: direction, disabled: isDisabled } = read();
				const along = swipeDisplacement(direction, info.deltaX, info.deltaY);
				const velocity = swipeDisplacement(direction, info.releaseVelocityX, info.releaseVelocityY);
				if (shouldOpenOnRelease({
					displacement: along,
					velocity,
					threshold: swipeOpenThreshold(popupSize()),
					direction: info.direction,
					openDirection: direction
				}) && !isDisabled) openDrawer(info.event);
				else if (openedBySwipe) closeDrawer(info.event);
				finish();
				return false;
			},
			onCancel: finish
		});
	}
	const gesture = gestureRef.current;
	useIsoLayoutEffect(() => {
		if (!element) return void 0;
		return bindSwipe({
			viewport: element,
			gesture,
			root: () => latest.current.element,
			enabled: () => latest.current.enabled,
			swipeDirection: () => latest.current.openDirection
		}).destroy;
	}, [element, gesture]);
	React.useEffect(() => {
		if (!enabled) {
			gesture.reset();
			resetStylesRef.current();
		}
	}, [enabled, gesture]);
	React.useEffect(() => {
		const settle = settleRef.current;
		return () => settle();
	}, []);
	return useRenderElement("div", componentProps, {
		state: {
			open,
			swiping: swipeActive,
			swipeDirection: openDirection,
			disabled
		},
		ref: [ref, setElement],
		stateAttributesMapping: swipeAreaMapping,
		props: [{
			role: "presentation",
			"aria-hidden": true,
			style: {
				pointerEvents: enabled ? void 0 : "none",
				touchAction: touchActionFor(openDirection)
			}
		}, elementProps]
	});
}
if (process.env.NODE_ENV !== "production") DrawerSwipeArea.displayName = "DrawerSwipeArea";
//#endregion
export { DrawerSwipeArea };
