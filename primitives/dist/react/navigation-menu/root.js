"use client";
import { navigationActivationDirection, navigationContentSide, navigationReturnsFocus } from "../../core/navigation-menu.js";
import "../../core/open-change.js";
import { eventTargetElement } from "../../dom/node-type.js";
import { deepActiveElement } from "../../dom/focus.js";
import { dismissNewestTransientPopup, hasTransientPopup } from "../../dom/transient-popups.js";
import { getCssDimensions } from "../../dom/popup-resize.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { LayerParentProvider, useDismissLayer } from "../dismiss-layer.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useStableCallback } from "../useStableCallback.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { useControlled } from "../useControlled.js";
import { useHoverBinding, usePopupHover } from "../popup/hover.js";
import { PopupRootProvider, usePopupRoot } from "../popup/root.js";
import { NavigationMenuPositionedContext, NavigationMenuRootContext, useNavigationMenuRootContextOptional } from "./context.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/navigation-menu/root.tsx
/** The size the popup has now, to hold while its content leaves (Base UI's `setSharedFixedSize`); null when it has none to hold. */
function measureSize(popup, positioner) {
	if (!popup || !positioner) return null;
	const { width, height } = getCssDimensions(popup);
	return width === 0 || height === 0 ? null : {
		width,
		height
	};
}
function holdSize(popup, positioner, size) {
	if (!popup || !positioner) return;
	popup.style.setProperty("--popup-width", `${size.width}px`);
	popup.style.setProperty("--popup-height", `${size.height}px`);
	positioner.style.setProperty("--positioner-width", `${size.width}px`);
	positioner.style.setProperty("--positioner-height", `${size.height}px`);
}
function boxOf(element) {
	return element.getBoundingClientRect();
}
/** Groups all parts of the navigation menu. Renders a `<nav>`, or a `<div>` when nested. */
function NavigationMenuRoot(componentProps) {
	const { value: valueProp, defaultValue = null, onValueChange, actionsRef, onOpenChangeComplete, delay = 50, closeDelay = 50, orientation = "horizontal", children, ref, ...rest } = componentProps;
	const parent = useNavigationMenuRootContextOptional();
	const nested = parent !== null;
	const [value, setValueState] = useControlled({
		controlled: valueProp,
		default: defaultValue,
		name: "NavigationMenu",
		state: "value"
	});
	const open = value != null;
	const rootRef = React.useRef(null);
	const [activeTrigger, setActiveTrigger] = React.useState(null);
	const [viewportElement, setViewportElement] = React.useState(null);
	const [viewportTargetElement, setViewportTargetElement] = React.useState(null);
	const [activationDirection, setActivationDirection] = React.useState(null);
	const [contentVersion, setContentVersion] = React.useState(0);
	const [focusRequest, setFocusRequest] = React.useState(null);
	const currentContentRef = React.useRef(null);
	const triggerValues = React.useRef(/* @__PURE__ */ new Map());
	const activeTriggerRef = React.useRef(null);
	const closeReason = React.useRef(void 0);
	const heldSize = React.useRef(null);
	const wasOpen = React.useRef(open);
	const mountedBefore = React.useRef(false);
	const stickIfOpen = React.useRef(true);
	const focusRequests = React.useRef(0);
	const orientationRef = React.useRef(orientation);
	orientationRef.current = orientation;
	const latest = React.useRef({
		value,
		open,
		onValueChange,
		parent,
		nested
	});
	useIsoLayoutEffect(() => {
		latest.current = {
			value,
			open,
			onValueChange,
			parent,
			nested
		};
	});
	const popupRef = React.useRef({
		popup: null,
		positioner: null,
		viewport: null
	});
	/** Where focus goes when a close gives it back: out of the content, onto the trigger the menu was open from. */
	const returnFocus = useStableCallback((reason, onlyIfLost) => {
		if (!navigationReturnsFocus(reason)) return;
		const trigger = activeTriggerRef.current;
		if (!trigger?.isConnected) return;
		const active = deepActiveElement(trigger.ownerDocument);
		const { popup, positioner, viewport } = popupRef.current;
		const lost = active === null || active === trigger.ownerDocument.body;
		const inside = [
			popup,
			positioner,
			viewport
		].some((region) => region !== null && active !== null && region.contains(active));
		if (onlyIfLost ? lost : inside || lost) trigger.focus({ preventScroll: true });
	});
	const exitComplete = useStableCallback((isOpen) => {
		if (isOpen) return;
		returnFocus(closeReason.current ?? "none", true);
		setActivationDirection(null);
		currentContentRef.current = null;
		closeReason.current = void 0;
		onOpenChangeComplete?.(false);
	});
	const commit = useStableCallback((nextValue, details) => {
		const { value: current, onValueChange: notify } = latest.current;
		if (!Object.is(nextValue, current)) notify?.(nextValue, details);
		if (details.isCanceled) return;
		if (nextValue == null) {
			closeReason.current = details.reason;
			heldSize.current = measureSize(popupRef.current.popup, popupRef.current.positioner);
		}
		setValueState(nextValue);
		const { parent: enclosing, nested: isNested } = latest.current;
		if (isNested && nextValue == null && details.reason === "link-press") enclosing?.setOpen(false, createChangeEventDetails("link-press", details.event, details.trigger));
	});
	const popup = usePopupRoot({
		kind: "navigation-menu",
		open,
		holdOnClose: actionsRef !== void 0,
		onOpenChangeComplete: exitComplete,
		onOpenChange: (next, details) => {
			if (!next) {
				commit(null, details);
				return;
			}
			const target = details.trigger === void 0 ? void 0 : triggerValues.current.get(details.trigger);
			if (target === void 0) {
				details.cancel();
				return;
			}
			commit(target, details);
		}
	});
	React.useImperativeHandle(actionsRef, () => ({ unmount: popup.unmount }), [popup.unmount]);
	useIsoLayoutEffect(() => {
		popupRef.current = {
			popup: popup.popupElement,
			positioner: popup.positionerElement,
			viewport: viewportElement
		};
	}, [
		popup.popupElement,
		popup.positionerElement,
		viewportElement
	]);
	const sideRef = React.useMemo(() => {
		let reported = null;
		return {
			get current() {
				if (reported !== null) return reported;
				const { popup: floating, viewport } = popupRef.current;
				const target = floating ?? viewport;
				const trigger = activeTriggerRef.current;
				if (!target || !trigger) return null;
				return navigationContentSide(boxOf(trigger), boxOf(target));
			},
			set current(next) {
				reported = next;
			}
		};
	}, []);
	const navPopup = React.useMemo(() => ({
		...popup,
		triggerElement: activeTrigger ?? popup.triggerElement,
		popupElement: popup.popupElement ?? viewportTargetElement ?? viewportElement,
		sideRef
	}), [
		popup,
		activeTrigger,
		viewportTargetElement,
		viewportElement,
		sideRef
	]);
	useIsoLayoutEffect(() => {
		if (!open || popup.openReason !== "trigger-hover") {
			stickIfOpen.current = true;
			return;
		}
		stickIfOpen.current = true;
		const timer = setTimeout(() => {
			stickIfOpen.current = false;
		}, 500);
		return () => clearTimeout(timer);
	}, [
		open,
		value,
		popup.openReason
	]);
	const hover = useHoverBinding(navPopup);
	useIsoLayoutEffect(() => {
		hover.config.current = {
			restMs: popup.mounted && popup.positionerElement ? 0 : delay,
			openDelay: 0,
			closeDelay,
			safePolygon: true
		};
	});
	usePopupHover(hover, navPopup.popupElement, true);
	/** Escape events already decided, so the React path and the document path never decide one twice. */
	const escapes = React.useRef(/* @__PURE__ */ new WeakSet());
	const layerRef = React.useRef(null);
	const layer = useDismissLayer({
		open,
		document: popup.popupElement?.ownerDocument ?? rootRef.current?.ownerDocument,
		elements: () => [
			rootRef.current,
			popupRef.current.viewport,
			...popup.regions()
		],
		focusOut: true,
		onDismiss: (reason, event) => {
			if (reason === "escape") {
				if (escapes.current.has(event)) return;
				escapes.current.add(event);
			}
			const why = reason === "escape" ? "escape-key" : reason === "focus-out" ? "focus-out" : "outside-press";
			const details = createChangeEventDetails(why, event);
			navPopup.setOpen(false, details);
			if (reason === "escape" && !details.isCanceled && !details.isPropagationAllowed) event.stopPropagation();
			const { parent: enclosing } = latest.current;
			if (reason !== "escape" && enclosing && !details.isCanceled && !enclosing.layer.contains(eventTargetElement(event)) && !enclosing.layer.containsEvent(event)) enclosing.setOpen(false, createChangeEventDetails(why, event));
		}
	});
	layerRef.current = layer;
	useIsoLayoutEffect(() => {
		const closed = wasOpen.current && !open;
		wasOpen.current = open;
		if (open) {
			heldSize.current = null;
			return;
		}
		if (!closed) return;
		setActivationDirection(null);
		if (heldSize.current) holdSize(popupRef.current.popup, popupRef.current.positioner, heldSize.current);
		heldSize.current = null;
		returnFocus(closeReason.current ?? "none", false);
	}, [open, returnFocus]);
	/**
	* Escape that reaches the menu through React (focus is on a trigger or in a panel, the usual case) is decided here, below the document, so a
	* key the menu consumed never reaches the host's own listeners; the document-level layer listener skips an event this has already decided.
	*/
	const escapeFromReact = React.useCallback((event) => {
		const native = event.nativeEvent;
		if (event.key !== "Escape" || native.isComposing || escapes.current.has(native) || !layerRef.current?.isTop()) return;
		const doc = event.currentTarget.ownerDocument;
		if (hasTransientPopup(doc)) {
			if (dismissNewestTransientPopup(doc, native)) event.stopPropagation();
			return;
		}
		escapes.current.add(native);
		const details = createChangeEventDetails("escape-key", native);
		navPopup.setOpen(false, details);
		if (!details.isCanceled && !details.isPropagationAllowed) event.stopPropagation();
	}, [navPopup]);
	const activate = React.useCallback((element) => {
		const previous = activeTriggerRef.current;
		if (previous && previous !== element && mountedBefore.current) {
			const direction = navigationActivationDirection(boxOf(previous), boxOf(element), orientationRef.current);
			if (direction !== null) setActivationDirection(direction);
		}
		activeTriggerRef.current = element;
		setActiveTrigger(element);
	}, []);
	useIsoLayoutEffect(() => {
		mountedBefore.current = popup.mounted;
	});
	const registerTrigger = React.useCallback((element, itemValue) => {
		triggerValues.current.set(element, itemValue);
		return () => {
			triggerValues.current.delete(element);
		};
	}, []);
	const requestFocus = React.useCallback((itemValue) => {
		focusRequests.current += 1;
		setFocusRequest({
			value: itemValue,
			id: focusRequests.current
		});
	}, []);
	const notifyContentChange = React.useCallback(() => setContentVersion((version) => version + 1), []);
	const context = React.useMemo(() => ({
		value,
		open,
		orientation,
		nested,
		popup: navPopup,
		hover,
		layer,
		setOpen: navPopup.setOpen,
		rootRef,
		activationDirection,
		activate,
		registerTrigger,
		activeTrigger,
		viewportElement,
		setViewportElement,
		viewportTargetElement,
		setViewportTargetElement,
		currentContentRef,
		contentVersion,
		notifyContentChange,
		focusRequest,
		requestFocus,
		stickIfOpen
	}), [
		value,
		open,
		orientation,
		nested,
		navPopup,
		hover,
		layer,
		activationDirection,
		activate,
		registerTrigger,
		activeTrigger,
		viewportElement,
		viewportTargetElement,
		contentVersion,
		notifyContentChange,
		focusRequest,
		requestFocus
	]);
	const element = useRenderElement(nested ? "div" : "nav", componentProps, {
		state: {
			open,
			nested
		},
		ref: [ref, rootRef],
		props: [
			{ ...layer.reactTreeProps },
			{ onKeyDown: escapeFromReact },
			omitRenderProps(rest),
			{ children }
		]
	});
	return /* @__PURE__ */ jsx(NavigationMenuRootContext.Provider, {
		value: context,
		children: /* @__PURE__ */ jsx(PopupRootProvider, {
			value: navPopup,
			children: /* @__PURE__ */ jsx(NavigationMenuPositionedContext.Provider, {
				value: false,
				children: /* @__PURE__ */ jsx(LayerParentProvider, {
					layer,
					children: element
				})
			})
		})
	});
}
if (process.env.NODE_ENV !== "production") NavigationMenuRoot.displayName = "NavigationMenuRoot";
//#endregion
export { NavigationMenuRoot };
