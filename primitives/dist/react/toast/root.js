"use client";
import { runAfterAnimations } from "../../dom/animation.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { transitionStatusMapping } from "../transition-status.js";
import { useStableCallback } from "../useStableCallback.js";
import { ToastRootContext, useToastLayout, useToastRuntime, useToastValue } from "./context.js";
import { useToastSwipe } from "./use-toast-swipe.js";
import * as React from "react";
import { flushSync } from "react-dom";
import { jsx } from "react/jsx-runtime";
//#region src/react/toast/root.tsx
const stateMapping = {
	...transitionStatusMapping,
	swipeDirection(value) {
		return value ? { "data-swipe-direction": value } : null;
	}
};
const DEFAULT_DIRECTIONS = ["down", "right"];
/** Groups all parts of an individual toast. Renders a `<div>`. */
function ToastRoot(componentProps) {
	const { toast, swipeDirection = DEFAULT_DIRECTIONS, swipeThreshold, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { store } = useToastRuntime("Toast.Root");
	const directions = toast.positionerProps?.anchor !== void 0 ? [] : Array.isArray(swipeDirection) ? swipeDirection : [swipeDirection];
	const swipeEnabled = directions.length > 0;
	const rootRef = React.useRef(null);
	const [titleId, setTitleId] = React.useState();
	const [descriptionId, setDescriptionId] = React.useState();
	const layout = useToastLayout(store, toast.id);
	const domIndex = layout?.domIndex ?? -1;
	const visibleIndex = layout?.visibleIndex ?? -1;
	const offsetY = layout?.offsetY ?? 0;
	const focused = useToastValue(store, (state) => state.focused);
	const expanded = useToastValue(store, (state) => state.expanded);
	const ending = toast.transitionStatus === "ending";
	React.useEffect(() => {
		if (!ending || !rootRef.current) return void 0;
		return runAfterAnimations(rootRef.current, () => store.remove(toast.id));
	}, [
		ending,
		store,
		toast.id
	]);
	/** Measures the natural height (the root is let grow to `auto` for the reading) and tells the store; the first measurement ends the enter transition. */
	const recalculateHeight = useStableCallback((flush = false) => {
		const element = rootRef.current;
		if (!element) return;
		const previousHeight = element.style.height;
		element.style.height = "auto";
		const height = element.offsetHeight;
		element.style.height = previousHeight;
		const write = () => store.updateInternal(toast.id, {
			ref: rootRef,
			height,
			...toast.transitionStatus === "starting" ? { transitionStatus: void 0 } : null
		});
		if (flush) flushSync(write);
		else write();
	});
	useIsoLayoutEffect(() => recalculateHeight(), [recalculateHeight]);
	const latest = React.useRef({ toastId: toast.id });
	latest.current = { toastId: toast.id };
	const { snapshot: swipe, handlers } = useToastSwipe({
		element: () => rootRef.current,
		enabled: swipeEnabled,
		directions,
		swipeThreshold,
		onSwipeStart: () => store.setHovering(true),
		onDismiss: () => store.close(latest.current.toastId, "swipe")
	});
	React.useEffect(() => {
		if (!swipeEnabled) return void 0;
		const element = rootRef.current;
		if (!element) return void 0;
		const onTouchMove = (event) => {
			if (event.target instanceof Node && element.contains(event.target)) event.preventDefault();
		};
		element.addEventListener("touchmove", onTouchMove, { passive: false });
		return () => element.removeEventListener("touchmove", onTouchMove);
	}, [swipeEnabled]);
	const onPointerDown = (event) => {
		if (event.button !== 0) return;
		if (event.pointerType === "touch") store.pause("touch");
		handlers.onPointerDown(event);
	};
	const onKeyDown = (event) => {
		if (event.key !== "Escape") return;
		const root = rootRef.current;
		if (!root || !(event.target instanceof Node) || !root.contains(event.target)) return;
		store.close(toast.id, "escape");
	};
	const dx = swipe.offset.x - swipe.initial.x;
	const dy = swipe.offset.y - swipe.initial.y;
	const dragStyle = swipe.swiping || dx !== 0 || dy !== 0 || swipe.dismissed ? {
		transition: swipe.swiping ? "none" : void 0,
		transform: swipe.swiping ? `translateX(${swipe.offset.x}px) translateY(${swipe.offset.y}px) scale(${swipe.initial.scale})` : void 0,
		"--toast-swipe-movement-x": `${dx}px`,
		"--toast-swipe-movement-y": `${dy}px`
	} : {
		"--toast-swipe-movement-x": "0px",
		"--toast-swipe-movement-y": "0px"
	};
	const highPriority = toast.priority === "high";
	const defaultProps = {
		role: highPriority ? "alertdialog" : "dialog",
		tabIndex: highPriority && !focused ? -1 : 0,
		"aria-modal": false,
		"aria-labelledby": titleId,
		"aria-describedby": descriptionId,
		"aria-hidden": highPriority && !focused ? true : void 0,
		onPointerDown: swipeEnabled ? onPointerDown : void 0,
		onPointerMove: swipeEnabled ? handlers.onPointerMove : void 0,
		onPointerUp: swipeEnabled ? handlers.onPointerUp : void 0,
		onPointerCancel: swipeEnabled ? handlers.onPointerCancel : void 0,
		onKeyDown,
		inert: toast.limited || highPriority && !focused ? true : void 0,
		style: {
			...dragStyle,
			"--toast-index": toast.transitionStatus === "ending" ? domIndex : visibleIndex,
			"--toast-offset-y": `${offsetY}px`,
			"--toast-height": toast.height ? `${toast.height}px` : void 0
		}
	};
	const context = React.useMemo(() => ({
		rootRef,
		toast,
		titleId,
		setTitleId,
		descriptionId,
		setDescriptionId,
		swiping: swipe.swiping,
		swipeDirection: swipe.direction,
		recalculateHeight,
		index: domIndex,
		visibleIndex,
		expanded
	}), [
		toast,
		titleId,
		descriptionId,
		swipe.swiping,
		swipe.direction,
		recalculateHeight,
		domIndex,
		visibleIndex,
		expanded
	]);
	const state = {
		transitionStatus: toast.transitionStatus,
		expanded,
		limited: toast.limited,
		type: toast.type,
		swiping: swipe.swiping,
		swipeDirection: swipe.direction
	};
	const element = useRenderElement("div", componentProps, {
		ref: [ref, rootRef],
		state,
		stateAttributesMapping: stateMapping,
		props: [defaultProps, elementProps]
	});
	return /* @__PURE__ */ jsx(ToastRootContext.Provider, {
		value: context,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") ToastRoot.displayName = "ToastRoot";
//#endregion
export { ToastRoot };
