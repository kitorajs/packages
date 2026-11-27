"use client";
import { createDelayGroup } from "../../core/delay-group.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useId as useId$1 } from "../useId.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { PopupHandle, renderPayloadChildren, usePublishPopupHost, useResolvedTrigger, useTriggerRegistration } from "../popup/handle.js";
import { triggerOpenStateMapping } from "../state-mappings.js";
import { popupMapping, startingStyle } from "../popup/mappings.js";
import { PositionerContext, usePositioner, usePositionerContext } from "../popup/positioner.js";
import { useArrow } from "../popup/arrow.js";
import { usePopupViewportElement } from "../popup/viewport.js";
import { usePopupHover, useTriggerHover } from "../popup/hover.js";
import { PopupPortalImpl } from "../popup/portal.js";
import { PopupRootProvider, usePopupRoot, usePopupRootContext, usePopupRootContextOptional } from "../popup/root.js";
import { useHoverPopupInteractions } from "../popup/hover-popup.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
/** Connects a `Tooltip.Root` with `Tooltip.Trigger`s that sit elsewhere in the tree, and opens it from code. Create it with `Tooltip.createHandle()`. */
var TooltipHandle = class extends PopupHandle {
	constructor() {
		super("tooltip");
	}
};
/** Creates a handle to connect a `Tooltip.Root` with detached `Tooltip.Trigger`s. */
function createTooltipHandle() {
	return new TooltipHandle();
}
const TooltipProviderContext = /* @__PURE__ */ React.createContext(null);
/** Shares a delay between tooltips: once one is open, the adjacent ones show instantly. */
function TooltipProvider(props) {
	const { delay, closeDelay, timeout = 400, children } = props;
	const value = React.useMemo(() => ({
		delay,
		closeDelay,
		group: createDelayGroup({
			delay: {
				open: delay,
				close: closeDelay
			},
			timeoutMs: timeout
		})
	}), [
		delay,
		closeDelay,
		timeout
	]);
	return /* @__PURE__ */ jsx(TooltipProviderContext.Provider, {
		value,
		children
	});
}
if (process.env.NODE_ENV !== "production") TooltipProvider.displayName = "TooltipProvider";
const TooltipContext = /* @__PURE__ */ React.createContext(null);
function useTooltipContext(part) {
	const value = React.useContext(TooltipContext);
	if (!value) throw new Error(`kitora: <${part}> must be used within <Tooltip.Root>.`);
	return value;
}
/** Groups all parts of the tooltip. Renders no element of its own. */
function TooltipRoot(props) {
	const { open, defaultOpen, onOpenChange, onOpenChangeComplete, disabled = false, disableHoverablePopup = false, trackCursorAxis = "none", triggerId, defaultTriggerId, actionsRef, handle, children } = props;
	const provider = React.useContext(TooltipProviderContext);
	const root = usePopupRoot({
		kind: "tooltip",
		open,
		defaultOpen,
		onOpenChange,
		onOpenChangeComplete,
		disabled,
		handle,
		triggerId,
		defaultTriggerId,
		actionsRef
	});
	const interactions = useHoverPopupInteractions(root, () => void 0);
	const closeOnClick = React.useRef(true);
	const cursor = React.useRef(null);
	const update = React.useRef(null);
	const latest = React.useRef(root);
	useIsoLayoutEffect(() => {
		latest.current = root;
	});
	const group = provider?.group;
	const { popupId } = root;
	const isOpen = root.open;
	useIsoLayoutEffect(() => {
		if (!group) return;
		if (isOpen) group.opened(popupId, {
			close: () => latest.current.setOpen(false, createChangeEventDetails("none")),
			setInstantPhase: (instant) => latest.current.setInstantOverride(instant)
		});
		else group.closed(popupId, () => latest.current.open);
	}, [
		group,
		popupId,
		isOpen
	]);
	useIsoLayoutEffect(() => () => group?.forget(popupId), [group, popupId]);
	const value = React.useMemo(() => ({
		...interactions,
		disabled,
		disableHoverablePopup,
		trackCursorAxis,
		closeOnClick,
		provider,
		cursor,
		update
	}), [
		interactions,
		disabled,
		disableHoverablePopup,
		trackCursorAxis,
		provider
	]);
	const host = React.useMemo(() => ({
		root,
		tooltip: value
	}), [root, value]);
	usePublishPopupHost(root.store, host, root.open, (next, trigger) => {
		const details = createChangeEventDetails("imperative-action", void 0, trigger ?? void 0);
		latest.current.setOpen(next, details);
		return !details.isCanceled;
	});
	return /* @__PURE__ */ jsx(PopupRootProvider, {
		value: root,
		children: /* @__PURE__ */ jsx(TooltipContext.Provider, {
			value,
			children: renderPayloadChildren(children, root.payload)
		})
	});
}
if (process.env.NODE_ENV !== "production") TooltipRoot.displayName = "TooltipRoot";
/**
* The element a tooltip is attached to. Renders a `<button>`. Given a `handle` it may sit outside the Root; until that Root has mounted it
* renders the same element with nothing to show, so the element survives the Root mounting and unmounting.
*/
function TooltipTrigger(componentProps) {
	const { delay, closeDelay, closeOnClick = true, disabled: disabledProp, handle, payload, id: idProp, ref, ...rest } = componentProps;
	const contextRoot = usePopupRootContextOptional("tooltip");
	const contextTooltip = React.useContext(TooltipContext);
	const id = useId$1(idProp);
	const [element, setElement] = React.useState(null);
	const contextHost = React.useMemo(() => contextRoot && contextTooltip ? {
		root: contextRoot,
		tooltip: contextTooltip
	} : null, [contextRoot, contextTooltip]);
	const { store, host } = useResolvedTrigger(handle, contextRoot?.store ?? null, contextHost, "tooltip", "Tooltip.Trigger");
	useTriggerRegistration(store, id, element, payload);
	const root = host?.root ?? null;
	const tooltip = host?.tooltip ?? null;
	const isActive = root !== null && element !== null && root.triggerElement === element;
	const open = root !== null && root.open && isActive;
	const disabled = disabledProp ?? tooltip?.disabled ?? false;
	const provider = tooltip?.provider ?? null;
	useIsoLayoutEffect(() => {
		if (!isActive || !tooltip) return;
		tooltip.closeOnClick.current = closeOnClick;
		tooltip.hover.config.current = {
			get restMs() {
				if (!provider) return delay ?? 600;
				return provider.group.isWarm() ? 0 : delay ?? provider.delay ?? 600;
			},
			openDelay: 0,
			get closeDelay() {
				return closeDelay ?? (provider ? provider.closeDelay ?? 0 : 0);
			},
			safePolygon: !tooltip.disableHoverablePopup && tooltip.trackCursorAxis !== "both"
		};
	});
	useTriggerHover(tooltip?.hover ?? null, element, tooltip !== null && !disabled);
	const focus = tooltip?.focus ?? null;
	useIsoLayoutEffect(() => {
		if (!element || disabled || !focus) return void 0;
		return focus.attach(element);
	}, [
		element,
		disabled,
		focus
	]);
	const trackCursorAxis = tooltip?.trackCursorAxis ?? "none";
	const cursor = tooltip?.cursor ?? null;
	const update = tooltip?.update ?? null;
	useIsoLayoutEffect(() => {
		if (!element || trackCursorAxis === "none" || !cursor || !update) return void 0;
		const onMove = (event) => {
			cursor.current = {
				x: event.clientX,
				y: event.clientY
			};
			update.current?.();
		};
		element.addEventListener("mousemove", onMove);
		element.addEventListener("mouseenter", onMove);
		return () => {
			element.removeEventListener("mousemove", onMove);
			element.removeEventListener("mouseenter", onMove);
		};
	}, [
		element,
		trackCursorAxis,
		cursor,
		update
	]);
	const state = { open };
	const elementProps = omitRenderProps(rest);
	return useRenderElement("button", componentProps, {
		state,
		ref: [ref, setElement],
		props: [{
			id,
			"aria-describedby": open && root ? root.popupId : void 0,
			"data-trigger-disabled": disabled ? "" : void 0,
			...root && tooltip ? { onPointerDown(event) {
				root.pointerTypeRef.current = event.pointerType;
				if (root.open && isActive && closeOnClick && !disabled) {
					root.setOpen(false, createChangeEventDetails("trigger-press", event.nativeEvent, event.currentTarget));
					tooltip.focus.block(event.currentTarget);
				}
			} } : null
		}, elementProps],
		stateAttributesMapping: triggerOpenStateMapping
	});
}
if (process.env.NODE_ENV !== "production") TooltipTrigger.displayName = "TooltipTrigger";
/** Moves the popup into the page's body (or `container`) while it is open. */
function TooltipPortal(props) {
	const root = usePopupRootContext("tooltip", "Tooltip.Portal");
	return /* @__PURE__ */ jsx(PopupPortalImpl, {
		root,
		props,
		preserveTabOrder: props.preserveTabOrder ?? false
	});
}
if (process.env.NODE_ENV !== "production") TooltipPortal.displayName = "TooltipPortal";
/** A virtual anchor following the pointer along `axis` while staying on the trigger along the other one. */
function cursorAnchor(trigger, cursor, axis) {
	return {
		contextElement: trigger,
		getBoundingClientRect() {
			const box = trigger.getBoundingClientRect();
			const point = cursor.current ?? {
				x: box.x + box.width / 2,
				y: box.y + box.height / 2
			};
			const x = axis === "y" ? box.x : point.x;
			const y = axis === "x" ? box.y : point.y;
			const width = axis === "y" ? box.width : 0;
			const height = axis === "x" ? box.height : 0;
			return {
				x,
				y,
				width,
				height,
				top: y,
				left: x,
				right: x + width,
				bottom: y + height
			};
		}
	};
}
/** Places the tooltip against the trigger. Renders a `<div>`. */
function TooltipPositioner(props) {
	const root = usePopupRootContext("tooltip", "Tooltip.Positioner");
	const tooltip = useTooltipContext("Tooltip.Positioner");
	const tracking = tooltip.trackCursorAxis !== "none";
	const trigger = root.triggerElement;
	const anchorOverride = tracking && trigger ? cursorAnchor(trigger, tooltip.cursor, tooltip.trackCursorAxis) : void 0;
	const { element, context } = usePositioner({
		root,
		props,
		defaultSide: "top",
		inert: !root.open || tooltip.trackCursorAxis === "both" || tooltip.disableHoverablePopup,
		anchorOverride,
		onAnchored: (anchored) => {
			tooltip.update.current = anchored.update;
		},
		extraState: tracking ? { instant: "tracking-cursor" } : void 0
	});
	return /* @__PURE__ */ jsx(PositionerContext.Provider, {
		value: context,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") TooltipPositioner.displayName = "TooltipPositioner";
/** The tooltip's content. Renders a `<div>` with `role="tooltip"`. */
function TooltipPopup(componentProps) {
	const { ref, ...rest } = componentProps;
	const root = usePopupRootContext("tooltip", "Tooltip.Popup");
	const tooltip = useTooltipContext("Tooltip.Popup");
	const positioner = usePositionerContext("Tooltip.Popup");
	usePopupHover(tooltip.hover, root.popupElement, !tooltip.disabled);
	const state = {
		open: root.open,
		side: positioner.side,
		align: positioner.align,
		instant: root.instantType,
		transitionStatus: root.transitionStatus
	};
	return useRenderElement("div", componentProps, {
		state,
		ref: [
			ref,
			root.presence.ref,
			root.setPopupElement
		],
		props: [
			{
				id: root.popupId,
				role: "tooltip"
			},
			startingStyle(root.transitionStatus),
			omitRenderProps(rest)
		],
		stateAttributesMapping: popupMapping
	});
}
if (process.env.NODE_ENV !== "production") TooltipPopup.displayName = "TooltipPopup";
/** An arrow pointing at the trigger. Renders a `<div>`. */
function TooltipArrow(props) {
	const root = usePopupRootContext("tooltip", "Tooltip.Arrow");
	return useArrow("Tooltip.Arrow", root, props);
}
if (process.env.NODE_ENV !== "production") TooltipArrow.displayName = "TooltipArrow";
/**
* A viewport for content that animates when one tooltip is shown for several triggers (`handle` and `payload`). Put it inside the popup,
* around the content. Renders a `<div>`.
*/
function TooltipViewport(props) {
	return usePopupViewportElement("Tooltip.Viewport", usePopupRootContext("tooltip", "Tooltip.Viewport"), props);
}
if (process.env.NODE_ENV !== "production") TooltipViewport.displayName = "TooltipViewport";
//#endregion
export { TooltipArrow, TooltipHandle, TooltipPopup, TooltipPortal, TooltipPositioner, TooltipProvider, TooltipRoot, TooltipTrigger, TooltipViewport, createTooltipHandle };
