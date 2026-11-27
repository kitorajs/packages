"use client";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { LayerParentProvider } from "../dismiss-layer.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useId as useId$1 } from "../useId.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { PopupHandle, renderPayloadChildren, usePublishPopupHost, useResolvedTrigger, useTriggerRegistration } from "../popup/handle.js";
import { triggerOpenStateMapping } from "../state-mappings.js";
import { popupMapping, startingStyle } from "../popup/mappings.js";
import { PositionerContext, usePositioner, usePositionerContext } from "../popup/positioner.js";
import { useArrow } from "../popup/arrow.js";
import { usePopupBackdrop } from "../popup/backdrop.js";
import { usePopupViewportElement } from "../popup/viewport.js";
import { usePopupHover, useTriggerHover } from "../popup/hover.js";
import { PopupPortalImpl } from "../popup/portal.js";
import { PopupRootProvider, usePopupRoot, usePopupRootContext, usePopupRootContextOptional } from "../popup/root.js";
import { useHoverPopupInteractions } from "../popup/hover-popup.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
/** Connects a `PreviewCard.Root` with `PreviewCard.Trigger`s that sit elsewhere in the tree, and opens it from code. Create it with `PreviewCard.createHandle()`. */
var PreviewCardHandle = class extends PopupHandle {
	constructor() {
		super("preview-card");
	}
};
/** Creates a handle to connect a `PreviewCard.Root` with detached `PreviewCard.Trigger`s. */
function createPreviewCardHandle() {
	return new PreviewCardHandle();
}
const PreviewCardContext = /* @__PURE__ */ React.createContext(null);
function usePreviewCardContext(part) {
	const value = React.useContext(PreviewCardContext);
	if (!value) throw new Error(`kitora: <${part}> must be used within <PreviewCard.Root>.`);
	return value;
}
/** Groups all parts of the preview card. Renders no element of its own. */
function PreviewCardRoot(props) {
	const { open, defaultOpen, onOpenChange, onOpenChangeComplete, triggerId, defaultTriggerId, actionsRef, handle, children } = props;
	const root = usePopupRoot({
		kind: "preview-card",
		open,
		defaultOpen,
		onOpenChange,
		onOpenChangeComplete,
		handle,
		triggerId,
		defaultTriggerId,
		actionsRef
	});
	const delay = React.useRef(600);
	const interactions = useHoverPopupInteractions(root, () => delay.current);
	const value = React.useMemo(() => ({
		...interactions,
		delay
	}), [interactions]);
	const latest = React.useRef(root);
	useIsoLayoutEffect(() => {
		latest.current = root;
	});
	const host = React.useMemo(() => ({
		root,
		card: value
	}), [root, value]);
	usePublishPopupHost(root.store, host, root.open, (next, trigger) => {
		const details = createChangeEventDetails("imperative-action", void 0, trigger ?? void 0);
		latest.current.setOpen(next, details);
		return !details.isCanceled;
	});
	return /* @__PURE__ */ jsx(PopupRootProvider, {
		value: root,
		children: /* @__PURE__ */ jsx(PreviewCardContext.Provider, {
			value,
			children: renderPayloadChildren(children, root.payload)
		})
	});
}
if (process.env.NODE_ENV !== "production") PreviewCardRoot.displayName = "PreviewCardRoot";
/**
* A link that opens the preview card. Renders an `<a>`. Given a `handle` it may sit outside the Root; until that Root has mounted it renders
* the same element with nothing to open, so the element survives the Root mounting and unmounting.
*/
function PreviewCardTrigger(componentProps) {
	const { delay = 600, closeDelay = 300, handle, payload, id: idProp, ref, ...rest } = componentProps;
	const contextRoot = usePopupRootContextOptional("preview-card");
	const contextCard = React.useContext(PreviewCardContext);
	const id = useId$1(idProp);
	const [element, setElement] = React.useState(null);
	const contextHost = React.useMemo(() => contextRoot && contextCard ? {
		root: contextRoot,
		card: contextCard
	} : null, [contextRoot, contextCard]);
	const { store, host } = useResolvedTrigger(handle, contextRoot?.store ?? null, contextHost, "preview-card", "PreviewCard.Trigger");
	useTriggerRegistration(store, id, element, payload);
	const root = host?.root ?? null;
	const card = host?.card ?? null;
	const open = root !== null && root.open && element !== null && root.triggerElement === element;
	useIsoLayoutEffect(() => {
		if (element === null || !root || !card || root.triggerElement !== element) return;
		card.delay.current = delay;
		card.hover.config.current = {
			restMs: 0,
			openDelay: delay,
			closeDelay,
			safePolygon: true
		};
	});
	useTriggerHover(card?.hover ?? null, element, true);
	const focus = card?.focus ?? null;
	useIsoLayoutEffect(() => element && focus ? focus.attach(element) : void 0, [element, focus]);
	return useRenderElement("a", componentProps, {
		state: { open },
		ref: [ref, setElement],
		props: [{ id }, omitRenderProps(rest)],
		stateAttributesMapping: triggerOpenStateMapping
	});
}
if (process.env.NODE_ENV !== "production") PreviewCardTrigger.displayName = "PreviewCardTrigger";
/** Moves the card into the page's body (or `container`) while it is open. */
function PreviewCardPortal(props) {
	const root = usePopupRootContext("preview-card", "PreviewCard.Portal");
	return /* @__PURE__ */ jsx(PopupPortalImpl, {
		root,
		props,
		preserveTabOrder: props.preserveTabOrder ?? false
	});
}
if (process.env.NODE_ENV !== "production") PreviewCardPortal.displayName = "PreviewCardPortal";
/** Places the card against the trigger. Renders a `<div>`. */
function PreviewCardPositioner(props) {
	const root = usePopupRootContext("preview-card", "PreviewCard.Positioner");
	const { element, context } = usePositioner({
		root,
		props,
		defaultSide: "bottom",
		inert: !root.open
	});
	return /* @__PURE__ */ jsx(PositionerContext.Provider, {
		value: context,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") PreviewCardPositioner.displayName = "PreviewCardPositioner";
/** The card's content. Renders a `<div>`. */
function PreviewCardPopup(componentProps) {
	const { ref, ...rest } = componentProps;
	const root = usePopupRootContext("preview-card", "PreviewCard.Popup");
	const card = usePreviewCardContext("PreviewCard.Popup");
	const positioner = usePositionerContext("PreviewCard.Popup");
	usePopupHover(card.hover, root.popupElement, true);
	const state = {
		open: root.open,
		side: positioner.side,
		align: positioner.align,
		instant: root.instantType,
		transitionStatus: root.transitionStatus
	};
	const element = useRenderElement("div", componentProps, {
		state,
		ref: [
			ref,
			root.presence.ref,
			root.setPopupElement
		],
		props: [startingStyle(root.transitionStatus), omitRenderProps(rest)],
		stateAttributesMapping: popupMapping
	});
	return /* @__PURE__ */ jsx(LayerParentProvider, {
		layer: card.layer,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") PreviewCardPopup.displayName = "PreviewCardPopup";
/** An arrow pointing at the trigger. Renders a `<div>`. */
function PreviewCardArrow(props) {
	const root = usePopupRootContext("preview-card", "PreviewCard.Arrow");
	return useArrow("PreviewCard.Arrow", root, props);
}
if (process.env.NODE_ENV !== "production") PreviewCardArrow.displayName = "PreviewCardArrow";
/** An overlay displayed beneath the card. Renders a `<div>`. */
function PreviewCardBackdrop(props) {
	return usePopupBackdrop(usePopupRootContext("preview-card", "PreviewCard.Backdrop"), props);
}
if (process.env.NODE_ENV !== "production") PreviewCardBackdrop.displayName = "PreviewCardBackdrop";
/**
* A viewport for content that animates when one card is opened by several triggers (`handle` and `payload`). Put it inside the popup,
* around the content. Renders a `<div>`.
*/
function PreviewCardViewport(props) {
	return usePopupViewportElement("PreviewCard.Viewport", usePopupRootContext("preview-card", "PreviewCard.Viewport"), props);
}
if (process.env.NODE_ENV !== "production") PreviewCardViewport.displayName = "PreviewCardViewport";
//#endregion
export { PreviewCardArrow, PreviewCardBackdrop, PreviewCardHandle, PreviewCardPopup, PreviewCardPortal, PreviewCardPositioner, PreviewCardRoot, PreviewCardTrigger, PreviewCardViewport, createPreviewCardHandle };
