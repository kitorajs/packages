"use client";
import { Portal, portalAttributes } from "../portal.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useDirection } from "../direction.js";
import { useAnchored } from "../use-anchored.js";
import { positionerMapping } from "../popup/mappings.js";
import { PositionerContext, usePositionerContext } from "../popup/positioner.js";
import { useToastLayout, useToastRuntime } from "./context.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/toast/anchored.tsx
/** The anchor of the toast a child `Positioner` was given (`toast.positionerProps.anchor`, or its own `anchor`). */
function anchorOfChildren(children) {
	for (const child of React.Children.toArray(children)) {
		if (!React.isValidElement(child)) continue;
		const props = child.props;
		const anchor = props.anchor ?? props.toast?.positionerProps?.anchor;
		if (typeof Element !== "undefined" && anchor instanceof Element) return anchor;
	}
	return null;
}
/** A portal element that moves the viewport (or an anchored toast) to a different part of the DOM; appended to `<body>` by default, or to the scope that contains the anchor. */
function ToastPortal(props) {
	const { container, anchor, children, ...rest } = props;
	return /* @__PURE__ */ jsx(Portal, {
		container,
		near: anchor ?? anchorOfChildren(children),
		attributes: portalAttributes(rest),
		children
	});
}
if (process.env.NODE_ENV !== "production") ToastPortal.displayName = "ToastPortal";
/** Positions the toast against the anchor. Renders a `<div>`. */
function ToastPositioner(componentProps) {
	const { toast, anchor: anchorProp, ref, ...props } = componentProps;
	const { store } = useToastRuntime("Toast.Positioner");
	const own = toast.positionerProps;
	const { positionMethod = own?.positionMethod ?? "absolute", side = own?.side ?? "top", align = own?.align ?? "center", sideOffset = own?.sideOffset ?? 0, alignOffset = own?.alignOffset ?? 0, collisionBoundary = own?.collisionBoundary ?? "clipping-ancestors", collisionPadding = own?.collisionPadding ?? 5, arrowPadding = own?.arrowPadding ?? 5, sticky = own?.sticky ?? false, disableAnchorTracking = own?.disableAnchorTracking ?? false, collisionAvoidance = own?.collisionAvoidance ?? { fallbackAxisSide: "end" }, lazyFlip = own?.lazyFlip ?? false, adaptiveOrigin = own?.adaptiveOrigin ?? false, ...rest } = props;
	const anchor = anchorProp ?? own?.anchor ?? null;
	const rtl = useDirection() === "rtl";
	const layout = useToastLayout(store, toast.id);
	const anchored = useAnchored({
		enabled: true,
		anchor,
		side,
		align,
		sideOffset,
		alignOffset,
		collisionPadding,
		collisionAvoidance,
		boundary: collisionBoundary,
		sticky,
		arrowPadding,
		lazyFlip,
		adaptiveOrigin,
		strategy: positionMethod,
		rtl,
		autoUpdate: disableAnchorTracking ? false : void 0
	});
	const state = {
		side: anchored.side,
		align: anchored.align,
		anchorHidden: anchored.anchorHidden
	};
	const index = layout ? toast.transitionStatus === "ending" ? layout.domIndex : layout.visibleIndex : 0;
	const element = useRenderElement("div", componentProps, {
		state,
		ref: [ref, anchored.setFloating],
		props: [{
			role: "presentation",
			style: {
				...anchored.positionerProps.style,
				"--toast-index": index
			}
		}, omitRenderProps(rest)],
		stateAttributesMapping: positionerMapping
	});
	const context = React.useMemo(() => ({
		side: anchored.side,
		align: anchored.align,
		anchorHidden: anchored.anchorHidden,
		arrowStyle: anchored.arrowStyle,
		arrowUncentered: anchored.arrowUncentered,
		setArrow: anchored.setArrow,
		isPositioned: anchored.isPositioned
	}), [
		anchored.side,
		anchored.align,
		anchored.anchorHidden,
		anchored.arrowStyle,
		anchored.arrowUncentered,
		anchored.setArrow,
		anchored.isPositioned
	]);
	return /* @__PURE__ */ jsx(PositionerContext.Provider, {
		value: context,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") ToastPositioner.displayName = "ToastPositioner";
/** Displays an element positioned against the toast anchor. Renders a `<div>`. */
function ToastArrow(componentProps) {
	const { ref, ...rest } = componentProps;
	const positioner = usePositionerContext("Toast.Arrow");
	const state = {
		side: positioner.side,
		align: positioner.align,
		uncentered: positioner.arrowUncentered
	};
	return useRenderElement("div", componentProps, {
		state,
		ref: [ref, positioner.setArrow],
		props: [{
			style: positioner.arrowStyle,
			"aria-hidden": true
		}, omitRenderProps(rest)]
	});
}
if (process.env.NODE_ENV !== "production") ToastArrow.displayName = "ToastArrow";
//#endregion
export { ToastArrow, ToastPortal, ToastPositioner };
