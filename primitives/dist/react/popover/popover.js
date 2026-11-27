"use client";
import { defaultInitialFocus } from "../../core/dialog.js";
import "../../core/open-change.js";
import { dismissNewestTransientPopup, hasTransientPopup } from "../../dom/transient-popups.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { LayerParentProvider, useDismissLayer } from "../dismiss-layer.js";
import { useFocusTrap } from "../focus-trap.js";
import { useInertOutside } from "../inert-outside.js";
import "../portal.js";
import { useScrollLock } from "../scroll-lock.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useId as useId$1 } from "../useId.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { useButton } from "../useButton.js";
import { Shield } from "../shield.js";
import { PopupHandle, renderPayloadChildren, usePublishPopupHost, useResolvedTrigger, useTriggerRegistration } from "../popup/handle.js";
import { resolveFinalFocus, resolveInitialFocus } from "../focus-props.js";
import { pressableTriggerOpenStateMapping, triggerOpenStateMapping } from "../state-mappings.js";
import { popupMapping, startingStyle } from "../popup/mappings.js";
import { PositionerContext, usePositioner, usePositionerContext } from "../popup/positioner.js";
import { useArrow } from "../popup/arrow.js";
import { usePopupBackdrop } from "../popup/backdrop.js";
import { usePopupViewportElement } from "../popup/viewport.js";
import { useHoverBinding, usePopupHover, useTriggerHover } from "../popup/hover.js";
import { PopupPortalImpl } from "../popup/portal.js";
import { PopupRootProvider, usePopupRoot, usePopupRootContext, usePopupRootContextOptional } from "../popup/root.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
/** Connects a `Popover.Root` with `Popover.Trigger`s that sit elsewhere in the tree, and opens it from code. Create it with `Popover.createHandle()`. */
var PopoverHandle = class extends PopupHandle {
	constructor() {
		super("popover");
	}
};
/** Creates a handle to connect a `Popover.Root` with detached `Popover.Trigger`s. */
function createPopoverHandle() {
	return new PopoverHandle();
}
const PopoverContext = /* @__PURE__ */ React.createContext(null);
function usePopoverContext(part) {
	const value = React.useContext(PopoverContext);
	if (!value) throw new Error(`kitora: <${part}> must be used within <Popover.Root>.`);
	return value;
}
/** Groups all parts of the popover. Renders no element of its own. */
function PopoverRoot(props) {
	const { open, defaultOpen, onOpenChange, onOpenChangeComplete, modal = false, layerId, triggerId, defaultTriggerId, actionsRef, handle, children } = props;
	const root = usePopupRoot({
		kind: "popover",
		open,
		defaultOpen,
		onOpenChange,
		onOpenChangeComplete,
		handle,
		triggerId,
		defaultTriggerId,
		actionsRef
	});
	const [closeParts, setCloseParts] = React.useState(0);
	const registerClosePart = React.useCallback(() => {
		setCloseParts((count) => count + 1);
		return () => setCloseParts((count) => count - 1);
	}, []);
	const hasClosePart = closeParts > 0;
	const focusManagerModal = modal !== false && hasClosePart;
	const hover = useHoverBinding(root);
	const stickIfOpen = React.useRef(true);
	const hoverEnabled = React.useRef(false);
	const latest = React.useRef(root);
	useIsoLayoutEffect(() => {
		latest.current = root;
	});
	useIsoLayoutEffect(() => {
		if (!root.open || root.openReason !== "trigger-hover") {
			stickIfOpen.current = true;
			return;
		}
		stickIfOpen.current = true;
		const timer = setTimeout(() => {
			stickIfOpen.current = false;
		}, 500);
		return () => clearTimeout(timer);
	}, [root.open, root.openReason]);
	/** Escape events already decided, so the React path and the document path never decide one twice. */
	const escapes = React.useRef(/* @__PURE__ */ new WeakSet());
	const layerRef = React.useRef(null);
	const layer = useDismissLayer({
		open: root.open,
		id: layerId,
		document: root.popupElement?.ownerDocument,
		elements: () => latest.current.regions(),
		focusOut: !focusManagerModal && root.openReason !== "trigger-hover",
		onDismiss: (reason, event) => {
			if (reason === "escape") {
				if (escapes.current.has(event)) return;
				escapes.current.add(event);
			}
			const details = createChangeEventDetails(reason === "escape" ? "escape-key" : reason === "focus-out" ? "focus-out" : "outside-press", event);
			latest.current.setOpen(false, details);
			if (reason === "escape" && !details.isPropagationAllowed) event.stopPropagation();
		}
	});
	layerRef.current = layer;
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
		latest.current.setOpen(false, details);
		if (!details.isPropagationAllowed) event.stopPropagation();
	}, []);
	const value = React.useMemo(() => ({
		modal,
		layer,
		hover,
		hasClosePart,
		registerClosePart,
		stickIfOpen,
		hoverEnabled,
		escapeFromReact
	}), [
		modal,
		layer,
		hover,
		hasClosePart,
		registerClosePart,
		escapeFromReact
	]);
	const host = React.useMemo(() => ({
		root,
		popover: value
	}), [root, value]);
	usePublishPopupHost(root.store, host, root.open, (next, trigger) => {
		const details = createChangeEventDetails("imperative-action", void 0, trigger ?? void 0);
		latest.current.setOpen(next, details);
		return !details.isCanceled;
	});
	return /* @__PURE__ */ jsx(PopupRootProvider, {
		value: root,
		children: /* @__PURE__ */ jsx(PopoverContext.Provider, {
			value,
			children: renderPayloadChildren(children, root.payload)
		})
	});
}
if (process.env.NODE_ENV !== "production") PopoverRoot.displayName = "PopoverRoot";
/**
* A button that opens the popover. Renders a `<button>`. Given a `handle` it may sit outside the Root; until that Root has mounted it renders
* the same element with nothing to open, so the element survives the Root mounting and unmounting (focus stays on it).
*/
function PopoverTrigger(componentProps) {
	const { disabled = false, nativeButton = true, openOnHover = false, delay = 300, closeDelay = 0, handle, payload, id: idProp, ref, ...rest } = componentProps;
	const contextRoot = usePopupRootContextOptional("popover");
	const contextPopover = React.useContext(PopoverContext);
	const id = useId$1(idProp);
	const [element, setElement] = React.useState(null);
	const contextHost = React.useMemo(() => contextRoot && contextPopover ? {
		root: contextRoot,
		popover: contextPopover
	} : null, [contextRoot, contextPopover]);
	const { store, host } = useResolvedTrigger(handle, contextRoot?.store ?? null, contextHost, "popover", "Popover.Trigger");
	useTriggerRegistration(store, id, element, payload);
	const root = host?.root ?? null;
	const popover = host?.popover ?? null;
	const isActive = root !== null && element !== null && root.triggerElement === element;
	const open = root !== null && root.open && isActive;
	useIsoLayoutEffect(() => {
		if (!isActive || !popover) return;
		popover.hover.config.current = {
			restMs: delay,
			openDelay: 0,
			closeDelay,
			safePolygon: true
		};
		popover.hoverEnabled.current = openOnHover && !disabled;
	});
	const hoverOn = root !== null && openOnHover && !disabled && (root.openMethod !== "touch" || root.openReason !== "trigger-press");
	useTriggerHover(popover?.hover ?? null, element, hoverOn);
	const openReason = root?.openReason;
	const mapping = React.useMemo(() => ({ open: openReason === "trigger-press" ? pressableTriggerOpenStateMapping.open : triggerOpenStateMapping.open }), [openReason]);
	const state = {
		disabled,
		open
	};
	const elementProps = omitRenderProps(rest);
	const { getButtonProps, buttonRef } = useButton({
		disabled,
		native: nativeButton
	});
	return useRenderElement("button", componentProps, {
		state,
		ref: [
			ref,
			setElement,
			buttonRef
		],
		props: [
			{
				id,
				"aria-haspopup": "dialog",
				"aria-expanded": open,
				"aria-controls": open && root ? root.popupId : void 0,
				...root && popover ? {
					onPointerDown(event) {
						root.pointerTypeRef.current = event.pointerType;
					},
					onKeyDown: popover.escapeFromReact,
					onClick(event) {
						if (disabled) return;
						const hoverOpened = root.open && root.openReason === "trigger-hover";
						const next = root.open && !isActive ? true : !(root.open && !(hoverOpened && popover.stickIfOpen.current));
						root.setOpen(next, createChangeEventDetails("trigger-press", event.nativeEvent, event.currentTarget));
					}
				} : null
			},
			elementProps,
			((external) => getButtonProps(external))
		],
		stateAttributesMapping: mapping
	});
}
if (process.env.NODE_ENV !== "production") PopoverTrigger.displayName = "PopoverTrigger";
/** Moves the popup into the page's body (or `container`) while it is open. */
function PopoverPortal(props) {
	const root = usePopupRootContext("popover", "Popover.Portal");
	const popover = usePopoverContext("Popover.Portal");
	return /* @__PURE__ */ jsx(PopupPortalImpl, {
		root,
		props,
		preserveTabOrder: props.preserveTabOrder ?? popover.modal === false
	});
}
if (process.env.NODE_ENV !== "production") PopoverPortal.displayName = "PopoverPortal";
/** Places the popup against the trigger. Renders a `<div>`. */
function PopoverPositioner(props) {
	const root = usePopupRootContext("popover", "Popover.Positioner");
	const popover = usePopoverContext("Popover.Positioner");
	const { element, context } = usePositioner({
		root,
		props,
		defaultSide: "bottom",
		inert: !root.open
	});
	const blocking = popover.modal === true && root.openReason !== "trigger-hover";
	const [touchFullWidth, setTouchFullWidth] = React.useState(false);
	const touchOpen = root.openMethod === "touch";
	useIsoLayoutEffect(() => {
		const positioner = root.positionerElement;
		if (!blocking || !root.open || !touchOpen || !positioner) {
			setTouchFullWidth(false);
			return;
		}
		const viewport = positioner.ownerDocument.documentElement.clientWidth;
		setTouchFullWidth(viewport > 0 && positioner.offsetWidth > 0 && positioner.offsetWidth >= viewport - 20);
	}, [
		blocking,
		root.open,
		touchOpen,
		root.positionerElement
	]);
	useScrollLock(blocking && root.open && (!touchOpen || touchFullWidth), root.triggerElement);
	return /* @__PURE__ */ jsxs(PositionerContext.Provider, {
		value: context,
		children: [root.mounted && blocking ? /* @__PURE__ */ jsx(Shield, {
			inert: !root.open,
			cutout: root.triggerElement
		}) : null, element]
	});
}
if (process.env.NODE_ENV !== "production") PopoverPositioner.displayName = "PopoverPositioner";
/** The popover's content. Renders a `<div>` with `role="dialog"`. */
function PopoverPopup(componentProps) {
	const { initialFocus, finalFocus, ref, ...rest } = componentProps;
	const root = usePopupRootContext("popover", "Popover.Popup");
	const popover = usePopoverContext("Popover.Popup");
	const positioner = usePositionerContext("Popover.Popup");
	const focusManagerModal = popover.modal !== false && popover.hasClosePart;
	const [ready, setReady] = React.useState(false);
	useIsoLayoutEffect(() => {
		setReady(true);
	}, []);
	const latest = React.useRef({
		initialFocus,
		finalFocus,
		root
	});
	useIsoLayoutEffect(() => {
		latest.current = {
			initialFocus,
			finalFocus,
			root
		};
	});
	useFocusTrap({
		enabled: root.open && ready && root.openReason !== "trigger-hover",
		container: root.popupElement,
		trap: focusManagerModal,
		layer: popover.layer,
		initialFocus: initialFocus === false ? false : () => {
			const { initialFocus: wanted, root: current } = latest.current;
			const method = current.openMethod ?? "";
			return resolveInitialFocus(wanted, method, defaultInitialFocus(method) === "popup" ? current.popupElement ?? true : true);
		},
		returnFocus: finalFocus === false ? false : () => {
			const { finalFocus: wanted, root: current } = latest.current;
			return resolveFinalFocus(wanted, current.openMethod ?? "", current.triggerElement);
		}
	});
	useInertOutside(root.open && focusManagerModal, root.popupElement?.closest(`[data-kitora-portal]`) ?? root.popupElement);
	usePopupHover(popover.hover, root.popupElement, popover.hoverEnabled.current);
	const state = {
		open: root.open,
		side: positioner.side,
		align: positioner.align,
		instant: root.instantType,
		transitionStatus: root.transitionStatus
	};
	const elementProps = omitRenderProps(rest);
	const element = useRenderElement("div", componentProps, {
		state,
		ref: [
			ref,
			root.presence.ref,
			root.setPopupElement
		],
		props: [
			{
				id: root.popupId,
				role: "dialog",
				tabIndex: -1,
				"aria-labelledby": root.titleId,
				"aria-describedby": root.descriptionId,
				onKeyDown: popover.escapeFromReact,
				...popover.layer.reactTreeProps
			},
			startingStyle(root.transitionStatus),
			elementProps
		],
		stateAttributesMapping: popupMapping
	});
	return /* @__PURE__ */ jsx(ClosePartContext.Provider, {
		value: popover.registerClosePart,
		children: /* @__PURE__ */ jsx(LayerParentProvider, {
			layer: popover.layer,
			children: element
		})
	});
}
if (process.env.NODE_ENV !== "production") PopoverPopup.displayName = "PopoverPopup";
const ClosePartContext = /* @__PURE__ */ React.createContext(null);
/** An arrow pointing at the trigger. Renders a `<div>`. */
function PopoverArrow(props) {
	const root = usePopupRootContext("popover", "Popover.Arrow");
	return useArrow("Popover.Arrow", root, props);
}
if (process.env.NODE_ENV !== "production") PopoverArrow.displayName = "PopoverArrow";
/** An overlay displayed beneath the popover. Renders a `<div>`. */
function PopoverBackdrop(props) {
	return usePopupBackdrop(usePopupRootContext("popover", "Popover.Backdrop"), props);
}
if (process.env.NODE_ENV !== "production") PopoverBackdrop.displayName = "PopoverBackdrop";
/**
* A viewport for content that animates when one popover is opened by several triggers (`handle` and `payload`). Put it inside the popup,
* around the content. Renders a `<div>`.
*/
function PopoverViewport(props) {
	return usePopupViewportElement("Popover.Viewport", usePopupRootContext("popover", "Popover.Viewport"), props);
}
if (process.env.NODE_ENV !== "production") PopoverViewport.displayName = "PopoverViewport";
/** A heading that labels the popover. Renders an `<h2>`. */
function PopoverTitle(componentProps) {
	const { id: idProp, ref, ...rest } = componentProps;
	const root = usePopupRootContext("popover", "Popover.Title");
	const id = useId$1(idProp);
	const { setTitleId } = root;
	useIsoLayoutEffect(() => {
		setTitleId(id);
		return () => setTitleId(void 0);
	}, [id, setTitleId]);
	return useRenderElement("h2", componentProps, {
		ref,
		props: [{ id }, omitRenderProps(rest)]
	});
}
if (process.env.NODE_ENV !== "production") PopoverTitle.displayName = "PopoverTitle";
/** A paragraph with description text for the popover. Renders a `<p>`. */
function PopoverDescription(componentProps) {
	const { id: idProp, ref, ...rest } = componentProps;
	const root = usePopupRootContext("popover", "Popover.Description");
	const id = useId$1(idProp);
	const { setDescriptionId } = root;
	useIsoLayoutEffect(() => {
		setDescriptionId(id);
		return () => setDescriptionId(void 0);
	}, [id, setDescriptionId]);
	return useRenderElement("p", componentProps, {
		ref,
		props: [{ id }, omitRenderProps(rest)]
	});
}
if (process.env.NODE_ENV !== "production") PopoverDescription.displayName = "PopoverDescription";
/** A button that closes the popover. Renders a `<button>`. */
function PopoverClose(componentProps) {
	const { disabled = false, nativeButton = true, ref, ...rest } = componentProps;
	const root = usePopupRootContext("popover", "Popover.Close");
	const register = React.useContext(ClosePartContext);
	useIsoLayoutEffect(() => register?.(), [register]);
	const { getButtonProps, buttonRef } = useButton({
		disabled,
		native: nativeButton
	});
	return useRenderElement("button", componentProps, {
		state: { disabled },
		ref: [ref, buttonRef],
		props: [
			{ onClick(event) {
				root.setOpen(false, createChangeEventDetails("close-press", event.nativeEvent, event.currentTarget));
			} },
			omitRenderProps(rest),
			((external) => getButtonProps(external))
		]
	});
}
if (process.env.NODE_ENV !== "production") PopoverClose.displayName = "PopoverClose";
//#endregion
export { PopoverArrow, PopoverBackdrop, PopoverClose, PopoverDescription, PopoverHandle, PopoverPopup, PopoverPortal, PopoverPositioner, PopoverRoot, PopoverTitle, PopoverTrigger, PopoverViewport, createPopoverHandle };
