"use client";
import { sideOf } from "../../core/placement-geometry.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useDirection } from "../direction.js";
import { useAnchored } from "../use-anchored.js";
import { positionerMapping, startingStyle } from "./mappings.js";
import * as React from "react";
//#region src/react/popup/positioner.tsx
const PositionerContext = /* @__PURE__ */ React.createContext(null);
if (process.env.NODE_ENV !== "production") PositionerContext.displayName = "PositionerContext";
function usePositionerContext(part) {
	const value = React.useContext(PositionerContext);
	if (!value) throw new Error(`kitora: <${part}> must be used within its Positioner.`);
	return value;
}
/** Whether `Portal` was given `keepMounted`: a kept-mounted closed popup is `hidden`. */
const KeepMountedContext = /* @__PURE__ */ React.createContext(false);
function resolveAnchor(anchor) {
	if (anchor === void 0 || anchor === null) return anchor;
	if (typeof anchor === "function") return anchor();
	if (typeof anchor === "object" && "current" in anchor && !("nodeType" in anchor) && !("getBoundingClientRect" in anchor)) return anchor.current;
	return anchor;
}
/** The shared body of the `Positioner` parts. Call it as a function from a component, not as an element. */
function usePositioner({ root, props, defaultSide, inert, anchorOverride, onAnchored, extraState, shiftCrossAxis, replaceStyle }) {
	const { anchor, positionMethod = "absolute", side = defaultSide, align = "center", sideOffset = 0, alignOffset = 0, collisionBoundary = "clipping-ancestors", collisionPadding = 5, arrowPadding = 5, sticky = false, disableAnchorTracking = false, collisionAvoidance = { fallbackAxisSide: "end" }, lazyFlip = false, adaptiveOrigin = false, ref, ...rest } = props;
	const keepMounted = React.useContext(KeepMountedContext);
	const rtl = useDirection() === "rtl";
	const wanted = anchorOverride !== void 0 ? anchorOverride : anchor;
	const anchored = useAnchored({
		enabled: root.mounted,
		anchor: () => resolveAnchor(wanted) ?? root.triggerElement,
		side,
		align,
		sideOffset,
		alignOffset,
		collisionPadding,
		collisionAvoidance,
		boundary: collisionBoundary,
		sticky,
		arrowPadding,
		shiftCrossAxis,
		lazyFlip,
		adaptiveOrigin: adaptiveOrigin || root.hasViewport,
		strategy: positionMethod,
		rtl,
		autoUpdate: disableAnchorTracking ? false : void 0
	});
	onAnchored?.(anchored);
	root.sideRef.current = anchored.result ? sideOf(anchored.result.placement) : null;
	const state = {
		open: root.open,
		side: anchored.side,
		align: anchored.align,
		anchorHidden: anchored.anchorHidden,
		instant: root.instantType,
		...extraState
	};
	const elementProps = omitRenderProps(rest);
	const style = {
		...replaceStyle ?? anchored.positionerProps.style,
		...inert ? { pointerEvents: "none" } : null
	};
	return {
		element: useRenderElement("div", props, {
			state,
			ref: [
				ref,
				anchored.setFloating,
				root.setPositionerElement
			],
			props: [
				{
					role: "presentation",
					hidden: !root.mounted && keepMounted,
					style
				},
				startingStyle(root.transitionStatus),
				elementProps
			],
			stateAttributesMapping: positionerMapping
		}),
		context: React.useMemo(() => ({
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
		])
	};
}
//#endregion
export { KeepMountedContext, PositionerContext, usePositioner, usePositionerContext };
