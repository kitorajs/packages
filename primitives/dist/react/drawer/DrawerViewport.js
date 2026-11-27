"use client";
import { clamp } from "../../core/math.js";
import { decideSnapRelease, isHorizontalDirection, releaseStrength, shouldDismissOnRelease, snapPointRange, swipeDismissThreshold } from "../../core/swipe.js";
import { bindSwipe, createSwipeGesture, elementAtPoint, ignoreSwipeForTextSelection, isSwipeIgnoredTarget } from "../../dom/swipe.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { useDialogPortalContext, useDialogRootContext } from "../dialog/context.js";
import { transitionStatusOf, viewportStateMapping } from "../dialog/parts.js";
import { DrawerViewportContext, useDrawerRootContext } from "./context.js";
import { useDrawerProviderStore } from "./provider.js";
import { useDrawerSnapPoints } from "./useDrawerSnapPoints.js";
import * as React from "react";
import { flushSync } from "react-dom";
import { jsx } from "react/jsx-runtime";
//#region src/react/drawer/DrawerViewport.tsx
const drawerViewportMapping = {
	open: viewportStateMapping.open,
	transitionStatus: viewportStateMapping.transitionStatus,
	nested: viewportStateMapping.nested
};
const REST = {
	swiping: false,
	direction: void 0,
	dismissed: false,
	offset: {
		x: 0,
		y: 0
	},
	initial: {
		x: 0,
		y: 0,
		scale: 1
	}
};
const SWIPE_DISMISS_ATTRIBUTE = "data-swipe-dismiss";
const SWIPING_ATTRIBUTE = "data-swiping";
const ENDING_ATTRIBUTE = "data-ending-style";
const PROGRESS_VARIABLE = "--drawer-swipe-progress";
const HEIGHT_VARIABLE = "--drawer-height";
function setAttribute(element, name, on) {
	if (!element) return;
	if (on) element.setAttribute(name, "");
	else element.removeAttribute(name);
}
/** A positioning container for the drawer popup that can be made scrollable, and the swipe handler. Renders a `<div>`. */
function DrawerViewport(componentProps) {
	const { ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const keepMounted = useDialogPortalContext("Drawer.Viewport");
	const dialog = useDialogRootContext("Drawer.Viewport");
	const { swipeDirection, snapToSequentialPoints, frontmostHeight, notifyParentSwipeProgressChange, notifyParentSwipingChange, indent } = useDrawerRootContext("Drawer.Viewport");
	const providerStore = useDrawerProviderStore();
	const visual = indent ? providerStore?.visual : void 0;
	const snap = useDrawerSnapPoints("Drawer.Viewport");
	const { open, mounted, nested, nestedOpenDrawerCount, viewportEl, popupEl, backdropRef, setOpen } = dialog;
	const nestedDrawerOpen = nestedOpenDrawerCount > 0;
	const [snapshot, setSnapshot] = React.useState(REST);
	const [swipeStrength, setSwipeStrength] = React.useState(null);
	const pendingSnapClose = React.useRef(void 0);
	const frame = React.useRef(0);
	const vertical = swipeDirection === "up" || swipeDirection === "down";
	const range = React.useMemo(() => snap.snapPoints && snap.snapPoints.length >= 2 && vertical && snap.resolvedSnapPoints.length >= 2 ? snapPointRange(snap.resolvedSnapPoints) : null, [
		snap.snapPoints,
		snap.resolvedSnapPoints,
		vertical
	]);
	const snapProgress = range && snap.activeSnapPointOffset !== null ? clamp((snap.activeSnapPointOffset - range.minOffset) / range.range, 0, 1) : null;
	const hasSnapPoints = Boolean(snap.snapPoints && snap.snapPoints.length > 0);
	const directions = React.useMemo(() => hasSnapPoints && vertical ? swipeDirection === "down" ? ["down", "up"] : ["up", "down"] : [swipeDirection], [
		hasSnapPoints,
		vertical,
		swipeDirection
	]);
	const latest = React.useRef({
		open,
		mounted,
		nested,
		nestedDrawerOpen,
		swipeDirection,
		directions,
		snapToSequentialPoints,
		snap,
		range,
		snapProgress,
		popupEl,
		viewportEl,
		backdropRef,
		setOpen,
		frontmostHeight,
		notifyParentSwipeProgressChange,
		notifyParentSwipingChange,
		visual
	});
	useIsoLayoutEffect(() => {
		latest.current = {
			open,
			mounted,
			nested,
			nestedDrawerOpen,
			swipeDirection,
			directions,
			snapToSequentialPoints,
			snap,
			range,
			snapProgress,
			popupEl,
			viewportEl,
			backdropRef,
			setOpen,
			frontmostHeight,
			notifyParentSwipeProgressChange,
			notifyParentSwipingChange,
			visual
		};
	});
	const gestureRef = React.useRef(null);
	const finishNestedSwipeRef = React.useRef(() => {});
	const applyProgressRef = React.useRef(() => {});
	if (gestureRef.current === null) {
		const read = () => latest.current;
		const setSwipeDismissed = (dismissed) => {
			const { popupEl: popup, backdropRef: backdrop } = read();
			setAttribute(popup, SWIPE_DISMISS_ATTRIBUTE, dismissed);
			setAttribute(backdrop.current, SWIPE_DISMISS_ATTRIBUTE, dismissed);
		};
		const clearSwipeRelease = () => {
			setSwipeDismissed(false);
			read().popupEl?.removeAttribute(ENDING_ATTRIBUTE);
			setSwipeStrength(null);
		};
		let nestedSwipeActive = false;
		const finishNestedSwipe = () => {
			if (!nestedSwipeActive) return;
			nestedSwipeActive = false;
			read().notifyParentSwipingChange?.(false);
		};
		finishNestedSwipeRef.current = finishNestedSwipe;
		const updateNestedSwipeActive = (details) => {
			if (nestedSwipeActive || !details) return;
			const along = isHorizontalDirection(details.direction ?? read().swipeDirection) ? details.deltaX : details.deltaY;
			if (!Number.isFinite(along) || Math.abs(along) < 10) return;
			nestedSwipeActive = true;
			read().notifyParentSwipingChange?.(true);
		};
		const applyProgress = (progress, track, notifyParent) => {
			const { open: isOpen, nested: isNested, backdropRef: backdrop, frontmostHeight: frontmost, notifyParentSwipeProgressChange: notifyParentProgress, visual: store } = read();
			const active = isOpen && !isNested && track;
			const value = active ? progress : 0;
			if (notifyParent && notifyParentProgress) {
				notifyParentProgress(isOpen && track ? progress : 0);
				if (!(isOpen && track) || progress <= 0) finishNestedSwipe();
			}
			store?.set({
				swipeProgress: value,
				frontmostHeight: value > 0 ? frontmost : 0
			});
			const element = backdrop.current;
			if (!element) return;
			if (!active || value <= 0) {
				element.style.setProperty(PROGRESS_VARIABLE, "0");
				element.style.removeProperty(HEIGHT_VARIABLE);
				return;
			}
			element.style.setProperty(PROGRESS_VARIABLE, `${value}`);
			if (frontmost > 0) element.style.setProperty(HEIGHT_VARIABLE, `${frontmost}px`);
			else element.style.removeProperty(HEIGHT_VARIABLE);
		};
		applyProgressRef.current = applyProgress;
		gestureRef.current = createSwipeGesture({
			element: () => read().popupEl,
			enabled: () => read().mounted && !read().nestedDrawerOpen,
			directions: () => read().directions,
			ignoreScrollableAncestors: true,
			ignoreInteractiveWhenTouch: false,
			swipeThreshold: (element, direction) => swipeDismissThreshold(isHorizontalDirection(direction) ? element.offsetWidth : element.offsetHeight),
			canStart: (position, { nativeEvent }) => {
				const popup = read().popupEl;
				if (!popup) return false;
				const doc = popup.ownerDocument;
				const touchLike = "touches" in nativeEvent || "pointerType" in nativeEvent && nativeEvent.pointerType === "touch";
				const fallback = nativeEvent.target instanceof Element ? nativeEvent.target : null;
				const at = elementAtPoint(doc, position.x, position.y) ?? fallback;
				if (!at || !popup.contains(at)) return false;
				if (touchLike && ignoreSwipeForTextSelection(doc, popup)) return false;
				if (nativeEvent.type === "touchstart" && isSwipeIgnoredTarget(at)) return false;
				return true;
			},
			onSwipeStart: (event) => {
				if ("touches" in event || "pointerType" in event && event.pointerType === "touch") return;
				const popup = read().popupEl;
				const selection = popup?.ownerDocument.getSelection?.();
				if (!popup || !selection || selection.isCollapsed) return;
				const anchor = selection.anchorNode?.nodeType === 1 ? selection.anchorNode : selection.anchorNode?.parentElement;
				const focus = selection.focusNode?.nodeType === 1 ? selection.focusNode : selection.focusNode?.parentElement;
				if (!(anchor && popup.contains(anchor)) && !(focus && popup.contains(focus))) return;
				selection.removeAllRanges();
			},
			onSwipingChange: (swiping) => {
				setAttribute(read().backdropRef.current, SWIPING_ATTRIBUTE, swiping);
				if (!swiping && !read().notifyParentSwipeProgressChange) finishNestedSwipe();
			},
			onChange: setSnapshot,
			onProgress: (progress, details) => {
				updateNestedSwipeActive(details);
				const s = read();
				const current = details?.direction;
				const isDismissSwipe = current === void 0 || current === s.swipeDirection;
				const hasPoints = Boolean(s.snap.snapPoints && s.snap.snapPoints.length > 0);
				const isVertical = s.swipeDirection === "down" || s.swipeDirection === "up";
				const track = hasPoints && isVertical || !hasPoints || s.swipeDirection === "left" || s.swipeDirection === "right" || isDismissSwipe;
				let resolved = progress;
				if (s.range && s.snap.popupHeight > 0) {
					if (details && Number.isFinite(details.deltaY)) {
						const base = s.snap.activeSnapPointOffset ?? s.range.minOffset;
						const next = clamp(base + details.deltaY, 0, s.snap.popupHeight);
						resolved = clamp((next - s.range.minOffset) / s.range.range, 0, 1);
					} else if (s.snapProgress !== null) resolved = s.snapProgress;
					else if (current === "down" || current === "up") {
						const displacement = progress * s.snap.popupHeight;
						const base = s.snap.activeSnapPointOffset ?? s.range.minOffset;
						const next = current === "down" ? base + displacement : base - displacement;
						resolved = clamp((next - s.range.minOffset) / s.range.range, 0, 1);
					}
				}
				applyProgress(resolved, track, true);
			},
			onRelease: (info) => {
				const s = read();
				const popup = s.popupEl;
				const startSwipeRelease = (direction) => {
					if (!popup) return;
					finishNestedSwipe();
					setSwipeDismissed(true);
					popup.style.removeProperty("transition");
					popup.setAttribute(ENDING_ATTRIBUTE, "");
					const size = direction && isHorizontalDirection(direction) ? popup.offsetWidth : popup.offsetHeight;
					flushSync(() => {
						setSwipeStrength(releaseStrength({
							direction,
							deltaX: info.deltaX,
							deltaY: info.deltaY,
							velocityX: info.velocityX,
							velocityY: info.velocityY,
							releaseVelocityX: info.releaseVelocityX,
							releaseVelocityY: info.releaseVelocityY,
							size,
							snapPointOffset: s.snap.snapPoints && s.snap.snapPoints.length > 0 ? s.snap.activeSnapPointOffset ?? 0 : 0
						}));
					});
				};
				const snapDetails = () => createChangeEventDetails("swipe", info.event);
				if (!s.snap.snapPoints || s.snap.snapPoints.length === 0) {
					if (!info.direction || !popup) {
						clearSwipeRelease();
						return;
					}
					const size = isHorizontalDirection(info.direction) ? popup.offsetWidth : popup.offsetHeight;
					const close = shouldDismissOnRelease({
						direction: info.direction,
						deltaX: info.deltaX,
						deltaY: info.deltaY,
						velocityX: info.velocityX,
						velocityY: info.velocityY,
						size
					});
					if (close) startSwipeRelease(info.direction);
					else clearSwipeRelease();
					return close;
				}
				if (s.swipeDirection !== "down" && s.swipeDirection !== "up") {
					clearSwipeRelease();
					return;
				}
				const decision = decideSnapRelease({
					swipeDirection: s.swipeDirection,
					deltaY: info.deltaY,
					velocityY: info.velocityY,
					releaseVelocityY: info.releaseVelocityY,
					points: s.snap.resolvedSnapPoints,
					currentOffset: s.snap.activeSnapPointOffset ?? 0,
					popupHeight: s.snap.popupHeight,
					sequential: s.snapToSequentialPoints
				});
				if (decision.kind === "none") {
					clearSwipeRelease();
					return;
				}
				if (decision.kind === "close") {
					pendingSnapClose.current = s.snap.activeSnapPoint;
					s.snap.setActiveSnapPoint(null, snapDetails());
					startSwipeRelease(s.swipeDirection);
					return true;
				}
				s.snap.setActiveSnapPoint(decision.value, snapDetails());
				clearSwipeRelease();
				return false;
			},
			onDismiss: (event) => {
				const s = read();
				s.visual?.set({
					swipeProgress: 0,
					frontmostHeight: 0
				});
				const backdrop = s.backdropRef.current;
				if (backdrop) {
					backdrop.style.setProperty(PROGRESS_VARIABLE, "0");
					backdrop.style.removeProperty(HEIGHT_VARIABLE);
				}
				const restoreSnapPoint = () => {
					const pending = pendingSnapClose.current;
					if (pending !== void 0) read().snap.setActiveSnapPoint(pending, createChangeEventDetails("swipe", event));
					pendingSnapClose.current = void 0;
				};
				const revert = () => {
					restoreSnapPoint();
					clearSwipeRelease();
					gestureRef.current?.reset();
				};
				if (!s.setOpen(false, "swipe", event)) {
					revert();
					return;
				}
				cancelAnimationFrame(frame.current);
				frame.current = requestAnimationFrame(() => {
					if (read().open) revert();
					else pendingSnapClose.current = void 0;
				});
			}
		});
	}
	const gesture = gestureRef.current;
	React.useEffect(() => {
		if (!viewportEl) return void 0;
		return bindSwipe({
			viewport: viewportEl,
			gesture,
			root: () => latest.current.viewportEl ?? latest.current.popupEl,
			enabled: () => latest.current.open && latest.current.mounted && !latest.current.nestedDrawerOpen,
			swipeDirection: () => latest.current.swipeDirection
		}).destroy;
	}, [viewportEl, gesture]);
	React.useEffect(() => {
		if (!open) return;
		gesture.reset();
		popupEl?.removeAttribute(ENDING_ATTRIBUTE);
		setAttribute(popupEl, SWIPE_DISMISS_ATTRIBUTE, false);
		setAttribute(backdropRef.current, SWIPE_DISMISS_ATTRIBUTE, false);
		setSwipeStrength(null);
	}, [
		open,
		gesture,
		popupEl,
		backdropRef
	]);
	React.useEffect(() => {
		if (!range || snapshot.swiping) return;
		applyProgressRef.current(!open || nested ? 0 : snapProgress ?? 0, true, false);
	}, [
		range,
		snapshot.swiping,
		open,
		nested,
		snapProgress,
		frontmostHeight,
		snap.popupHeight
	]);
	React.useEffect(() => {
		if (!notifyParentSwipeProgressChange) return void 0;
		if (!open) notifyParentSwipeProgressChange(0);
		return () => notifyParentSwipeProgressChange(0);
	}, [notifyParentSwipeProgressChange, open]);
	React.useEffect(() => () => {
		cancelAnimationFrame(frame.current);
		latest.current.visual?.set({
			swipeProgress: 0,
			frontmostHeight: 0
		});
		setAttribute(latest.current.backdropRef.current, SWIPING_ATTRIBUTE, false);
		finishNestedSwipeRef.current();
	}, []);
	const context = React.useMemo(() => ({
		swiping: snapshot.swiping,
		snapshot,
		swipeStrength
	}), [snapshot, swipeStrength]);
	const state = {
		open,
		nested,
		transitionStatus: transitionStatusOf(dialog)
	};
	const element = useRenderElement("div", componentProps, {
		enabled: keepMounted || mounted,
		state,
		ref: [ref, dialog.setViewportEl],
		stateAttributesMapping: drawerViewportMapping,
		props: [{
			role: "presentation",
			hidden: !mounted,
			style: { pointerEvents: open ? void 0 : "none" }
		}, elementProps]
	});
	return /* @__PURE__ */ jsx(DrawerViewportContext, {
		value: context,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") DrawerViewport.displayName = "DrawerViewport";
//#endregion
export { DrawerViewport };
