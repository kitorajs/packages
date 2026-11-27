"use client";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { LayerParentProvider } from "../dismiss-layer.js";
import { useFocusTrap } from "../focus-trap.js";
import { useScrollLock } from "../scroll-lock.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { useButton } from "../useButton.js";
import { visuallyHiddenInput } from "../visuallyHidden.js";
import { Shield } from "../shield.js";
import { resolveFinalFocus } from "../focus-props.js";
import { popupMapping, startingStyle } from "../popup/mappings.js";
import { PositionerContext, usePositioner } from "../popup/positioner.js";
import { useArrow } from "../popup/arrow.js";
import { usePopupBackdrop } from "../popup/backdrop.js";
import { PopupPortalImpl } from "../popup/portal.js";
import { ComboboxInPositionerContext, useComboboxContext } from "./context.js";
import { useInitialLiveRegionText } from "./live-region.js";
import { ComboboxCollection } from "./list-parts.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/combobox/popup.tsx
/**
* A visually hidden "Dismiss" button on either side of a modal combobox's popup (Base UI's `ComboboxInternalDismissButton`): a screen reader on a touch device
* (TalkBack has no Escape key) swipes to it and closes the popup. Not a tab stop, and only there while a `modal` popup is open.
*/
function ComboboxDismissButton() {
	const combobox = useComboboxContext("Combobox.Popup");
	const { getButtonProps, buttonRef } = useButton({ native: false });
	if (!combobox.modal || !combobox.root.open) return null;
	const props = getButtonProps({ onClick(event) {
		combobox.setOpen(false, createChangeEventDetails("close-press", event.nativeEvent, event.currentTarget));
	} });
	return /* @__PURE__ */ jsx("span", {
		ref: buttonRef,
		...props,
		"aria-label": "Dismiss",
		tabIndex: void 0,
		style: visuallyHiddenInput
	});
}
/** Moves the combobox popup into the page's body (or `container`) while it is open. */
function ComboboxPortal(props) {
	const combobox = useComboboxContext("Combobox.Portal");
	return /* @__PURE__ */ jsx(PopupPortalImpl, {
		root: combobox.root,
		props,
		preserveTabOrder: props.preserveTabOrder ?? combobox.inputInsidePopup
	});
}
if (process.env.NODE_ENV !== "production") ComboboxPortal.displayName = "ComboboxPortal";
/** An overlay displayed beneath the combobox popup. Renders a `<div>`. */
function ComboboxBackdrop(props) {
	return usePopupBackdrop(useComboboxContext("Combobox.Backdrop").root, props);
}
if (process.env.NODE_ENV !== "production") ComboboxBackdrop.displayName = "ComboboxBackdrop";
/** A touch-opened popup that is not nearly as wide as the screen leaves the page scrollable (so a swipe outside can dismiss it). */
const TOUCH_FULL_WIDTH_TOLERANCE_PX = 20;
/** Positions the combobox popup against the input (or its group, or the trigger). Renders a `<div>`. */
function ComboboxPositioner(componentProps) {
	const { anchor, side = "bottom", align = "center", collisionAvoidance, lazyFlip = true, ...rest } = componentProps;
	const combobox = useComboboxContext("Combobox.Positioner");
	const { root } = combobox;
	const empty = combobox.flatFilteredItems.length === 0;
	const resolvedAnchor = anchor ?? (combobox.inputInsidePopup ? combobox.triggerElement : combobox.inputGroupElement ?? combobox.inputElement);
	const { element, context } = usePositioner({
		root,
		props: {
			...rest,
			anchor: resolvedAnchor,
			side,
			align,
			lazyFlip,
			collisionAvoidance: collisionAvoidance ?? { fallbackAxisSide: "none" }
		},
		defaultSide: "bottom",
		inert: !root.open,
		extraState: { empty }
	});
	const { setPopupSide } = combobox;
	useIsoLayoutEffect(() => {
		setPopupSide(context.side);
	}, [context.side, setPopupSide]);
	const touch = root.openMethod === "touch";
	const [touchFullWidth, setTouchFullWidth] = React.useState(false);
	useIsoLayoutEffect(() => {
		const positioner = root.positionerElement;
		if (!combobox.modal || !root.open || !touch || !positioner) {
			setTouchFullWidth(false);
			return;
		}
		const viewport = positioner.ownerDocument.documentElement.clientWidth;
		setTouchFullWidth(viewport > 0 && positioner.offsetWidth > 0 && positioner.offsetWidth >= viewport - TOUCH_FULL_WIDTH_TOLERANCE_PX);
	}, [
		combobox.modal,
		root.open,
		touch,
		root.positionerElement
	]);
	useScrollLock(combobox.modal && root.open && (!touch || touchFullWidth), combobox.triggerElement ?? combobox.inputElement);
	return /* @__PURE__ */ jsx(PositionerContext.Provider, {
		value: context,
		children: /* @__PURE__ */ jsxs(ComboboxInPositionerContext.Provider, {
			value: true,
			children: [root.mounted && combobox.modal ? /* @__PURE__ */ jsx(Shield, {
				inert: !root.open,
				cutout: combobox.inputGroupElement ?? combobox.inputElement ?? combobox.triggerElement
			}) : null, element]
		})
	});
}
if (process.env.NODE_ENV !== "production") ComboboxPositioner.displayName = "ComboboxPositioner";
/** A container for the list (and, in a search popup, the input). Renders a `<div>`. */
function ComboboxPopup(componentProps) {
	const { initialFocus, finalFocus, ref, ...rest } = componentProps;
	const combobox = useComboboxContext("Combobox.Popup");
	const { root } = combobox;
	const positioner = React.useContext(PositionerContext);
	const insidePopup = combobox.inputInsidePopup;
	const empty = combobox.flatFilteredItems.length === 0;
	const latest = React.useRef({
		initialFocus,
		finalFocus,
		combobox
	});
	useIsoLayoutEffect(() => {
		latest.current = {
			initialFocus,
			finalFocus,
			combobox
		};
	});
	const { popupElement } = root;
	const wantsInitialFocus = insidePopup && root.open;
	useIsoLayoutEffect(() => {
		if (!wantsInitialFocus || !popupElement) return void 0;
		const view = popupElement.ownerDocument.defaultView ?? window;
		const frame = view.requestAnimationFrame(() => {
			const { initialFocus: wanted, combobox: current } = latest.current;
			let target;
			if (wanted === false) return;
			if (typeof wanted === "function") target = wanted(root.openMethod ?? "");
			else if (typeof wanted === "object" && wanted !== null) target = wanted.current;
			else target = root.openMethod === "touch" ? popupElement : current.inputElement ?? popupElement;
			const element = target === void 0 || target === true ? popupElement : target === false || target === null ? null : target;
			if (element && element.ownerDocument.activeElement !== element) element.focus({ preventScroll: true });
		});
		return () => view.cancelAnimationFrame(frame);
	}, [
		wantsInitialFocus,
		popupElement,
		root.openMethod
	]);
	const returnFocus = () => {
		const { finalFocus: wanted } = latest.current;
		const reason = root.openReason;
		if (reason === "outside-press" || reason === "focus-out") return wanted === void 0 ? false : resolveFinalFocus(wanted, root.openMethod ?? "", null) ?? false;
		return resolveFinalFocus(wanted, root.openMethod ?? "", root.triggerElement ?? combobox.triggerElement) ?? false;
	};
	useFocusTrap({
		enabled: insidePopup && root.open,
		container: root.popupElement,
		trap: false,
		layer: combobox.layer,
		initialFocus: false,
		returnFocus
	});
	const state = {
		open: root.open,
		side: positioner?.side ?? "bottom",
		align: positioner?.align ?? "center",
		anchorHidden: positioner?.anchorHidden ?? false,
		transitionStatus: root.transitionStatus,
		empty
	};
	const element = useRenderElement("div", componentProps, {
		state,
		ref: [
			ref,
			root.presence.ref,
			root.setPopupElement
		],
		props: [
			{
				role: insidePopup ? "dialog" : "presentation",
				tabIndex: -1,
				...combobox.layer.reactTreeProps,
				onFocus(event) {
					const target = event.target;
					if (root.openMethod !== "touch" && (target === event.currentTarget || combobox.listElement !== null && combobox.listElement.contains(target))) combobox.inputRef.current?.focus();
				},
				onKeyDown(event) {
					combobox.escapeFromReact(event);
				}
			},
			startingStyle(root.transitionStatus),
			omitRenderProps(rest)
		],
		stateAttributesMapping: popupMapping
	});
	return /* @__PURE__ */ jsxs(LayerParentProvider, {
		layer: combobox.layer,
		children: [element, /* @__PURE__ */ jsx(ComboboxDismissButton, {})]
	});
}
if (process.env.NODE_ENV !== "production") ComboboxPopup.displayName = "ComboboxPopup";
/** Displays an element positioned against the combobox popup anchor. Renders a `<div>`. */
function ComboboxArrow(props) {
	return useArrow("Combobox.Arrow", useComboboxContext("Combobox.Arrow").root, props);
}
if (process.env.NODE_ENV !== "production") ComboboxArrow.displayName = "ComboboxArrow";
/** The list of items: the `role="listbox"` the input controls. Renders a `<div>`. */
function ComboboxList(componentProps) {
	const { children, ref, ...rest } = componentProps;
	const combobox = useComboboxContext("Combobox.List");
	const resolved = typeof children === "function" ? /* @__PURE__ */ jsx(ComboboxCollection, { children }) : children;
	const state = { empty: combobox.flatFilteredItems.length === 0 };
	return useRenderElement("div", componentProps, {
		state,
		ref: [ref, combobox.setListElement],
		props: [{
			id: combobox.listId,
			role: combobox.grid ? "grid" : "listbox",
			"aria-multiselectable": combobox.multiple ? "true" : void 0,
			tabIndex: -1,
			children: resolved,
			onKeyDown(event) {
				combobox.keyboardActive.current = true;
				combobox.escapeFromReact(event);
			},
			onPointerMoveCapture() {
				combobox.keyboardActive.current = false;
			}
		}, omitRenderProps(rest)]
	});
}
if (process.env.NODE_ENV !== "production") ComboboxList.displayName = "ComboboxList";
/** A status message a screen reader announces politely (a count, "Loading…"). Renders a `<div role="status">` that is always in the document. */
function ComboboxStatus(componentProps) {
	const { ref, ...rest } = componentProps;
	const liveRef = useInitialLiveRegionText();
	return useRenderElement("div", componentProps, {
		ref: [ref, liveRef],
		props: [{
			role: "status",
			"aria-live": "polite",
			"aria-atomic": true
		}, omitRenderProps(rest)]
	});
}
if (process.env.NODE_ENV !== "production") ComboboxStatus.displayName = "ComboboxStatus";
/** Shows its children only while the list has no items. Renders a `<div role="status">` that is always in the document, so the text is announced when it appears. */
function ComboboxEmpty(componentProps) {
	const { children: childrenProp, ref, ...rest } = componentProps;
	const combobox = useComboboxContext("Combobox.Empty");
	const liveRef = useInitialLiveRegionText();
	const children = combobox.flatFilteredItems.length === 0 ? childrenProp : null;
	return useRenderElement("div", componentProps, {
		ref: [
			ref,
			combobox.emptyRef,
			rest.role === void 0 ? liveRef : void 0
		],
		props: [{
			children,
			role: "status",
			"aria-live": "polite",
			"aria-atomic": true
		}, omitRenderProps(rest)]
	});
}
if (process.env.NODE_ENV !== "production") ComboboxEmpty.displayName = "ComboboxEmpty";
//#endregion
export { ComboboxArrow, ComboboxBackdrop, ComboboxDismissButton, ComboboxEmpty, ComboboxList, ComboboxPopup, ComboboxPortal, ComboboxPositioner, ComboboxStatus };
