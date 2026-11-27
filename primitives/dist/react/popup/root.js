"use client";
import { instantTypeFor } from "../../core/open-change.js";
import { isHtmlElementNode, isMouseEventLike } from "../../dom/node-type.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { usePresence } from "../presence.js";
import { transitionStatusOfPresence } from "../transition-status.js";
import { useStableCallback } from "../useStableCallback.js";
import { useId as useId$1 } from "../useId.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { useControlled } from "../useControlled.js";
import { usePopupStore, usePopupStoreState } from "./handle.js";
import { createContext, createElement, useCallback, useContext, useImperativeHandle, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
//#region src/react/popup/root.ts
/**
* One context per family, not one shared: parts of different families compose on one element
* (`<TooltipTrigger render={<PopoverTrigger />}>` is how a rail item gets both), and each part must find ITS
* family's Root, not whichever Root is nearest.
*/
const PopupRootContexts = {
	popover: /* @__PURE__ */ createContext(null),
	tooltip: /* @__PURE__ */ createContext(null),
	"preview-card": /* @__PURE__ */ createContext(null),
	menu: /* @__PURE__ */ createContext(null),
	select: /* @__PURE__ */ createContext(null),
	combobox: /* @__PURE__ */ createContext(null),
	"navigation-menu": /* @__PURE__ */ createContext(null)
};
if (process.env.NODE_ENV !== "production") PopupRootContexts.popover.displayName = "PopoverRootContext";
if (process.env.NODE_ENV !== "production") PopupRootContexts.tooltip.displayName = "TooltipRootContext";
if (process.env.NODE_ENV !== "production") PopupRootContexts["preview-card"].displayName = "PreviewCardRootContext";
if (process.env.NODE_ENV !== "production") PopupRootContexts.menu.displayName = "MenuRootContext";
if (process.env.NODE_ENV !== "production") PopupRootContexts.select.displayName = "SelectRootContext";
if (process.env.NODE_ENV !== "production") PopupRootContexts.combobox.displayName = "ComboboxRootContext";
if (process.env.NODE_ENV !== "production") PopupRootContexts["navigation-menu"].displayName = "NavigationMenuRootContext";
/** Provides `value` to the parts of its family below. */
function PopupRootProvider({ value, children }) {
	return createElement(PopupRootContexts[value.kind].Provider, { value }, children);
}
/** The nearest Root of the family; throws with the part's name when there is none. */
function usePopupRootContext(kind, part) {
	const value = useContext(PopupRootContexts[kind]);
	if (!value) throw new Error(`kitora: <${part}> must be used within its Root.`);
	return value;
}
/** The nearest Root of the family, or null outside one: for a Trigger that may be detached and found its Root through a handle. */
function usePopupRootContextOptional(kind) {
	return useContext(PopupRootContexts[kind]);
}
function usePopupRoot(options) {
	const { kind, open: openProp, defaultOpen = false, onOpenChange, onOpenChangeComplete, disabled = false, handle, triggerId: triggerIdProp, defaultTriggerId, actionsRef, holdOnClose = false } = options;
	const controlled = openProp !== void 0;
	const [openState, setOpenState] = useControlled({
		controlled: openProp,
		default: defaultOpen,
		name: kind,
		state: "open"
	});
	const open = !disabled && openState;
	const [holdOnExit, setHoldOnExit] = useState(false);
	const presence = usePresence(open, {
		onOpenChangeComplete,
		holdOnExit: holdOnExit || holdOnClose
	});
	const store = usePopupStore(handle, kind);
	const stored = usePopupStoreState(store);
	const [openReason, setOpenReason] = useState(null);
	const [openMethod, setOpenMethod] = useState(null);
	const [instant, setInstant] = useState(void 0);
	const [instantOverride, setInstantOverride] = useState(false);
	const registered = useMemo(() => [...stored.triggers.values()].map((record) => record.element), [stored.triggers]);
	const triggerIdControlled = triggerIdProp !== void 0;
	const activeId = triggerIdControlled ? triggerIdProp : stored.activeTriggerId;
	const [popupElement, setPopupElement] = useState(null);
	const [positionerElement, setPositionerElement] = useState(null);
	const [titleId, setTitleId] = useState(void 0);
	const [descriptionId, setDescriptionId] = useState(void 0);
	const [hasViewport, setHasViewport] = useState(false);
	const live = useRef({
		popup: null,
		positioner: null
	});
	const pointerTypeRef = useRef(void 0);
	const sideRef = useRef(null);
	const popupId = useId$1();
	const regions = useCallback(() => {
		const triggers = [...store.getState().triggers.values()].map((record) => record.element);
		const doc = triggers[0]?.ownerDocument ?? (typeof document === "undefined" ? null : document);
		return [
			live.current.popup ?? doc?.getElementById(popupId) ?? null,
			live.current.positioner,
			...triggers
		].filter((el) => el !== null);
	}, [popupId, store]);
	const changeCallback = useStableCallback(onOpenChange);
	const setOpen = useStableCallback((next, base) => {
		let preventUnmount = false;
		const details = Object.assign(base, { preventUnmountOnClose() {
			preventUnmount = true;
		} });
		changeCallback(next, details);
		if (details.isCanceled) return;
		const keyboardClick = (details.reason === "trigger-press" || details.reason === "item-press" || details.reason === "input-press") && isMouseEventLike(details.event) && details.event.detail === 0;
		const method = next ? methodOf(details, keyboardClick, pointerTypeRef.current) : null;
		const apply = () => {
			setHoldOnExit(!next && preventUnmount);
			setOpenState(next);
			setOpenReason(details.reason);
			if (next) setOpenMethod(method);
			if (next && isHtmlElementNode(details.trigger) && !triggerIdControlled) {
				const id = store.triggerIdOf(details.trigger);
				if (id !== null) store.setActiveTrigger(id);
			}
			setInstant(instantTypeFor(kind, details.reason, next, keyboardClick));
		};
		if (details.reason === "trigger-hover") flushSync(apply);
		else apply();
	});
	useIsoLayoutEffect(() => {
		if (openState && disabled) setOpen(false, createChangeEventDetails("disabled"));
	}, [
		openState,
		disabled,
		setOpen
	]);
	useIsoLayoutEffect(() => {
		if (!presence.mounted) setOpenMethod(null);
	}, [presence.mounted]);
	const anonymousTriggers = useRef(0);
	const registerTrigger = useCallback((element, trigger) => {
		const id = trigger?.id ?? `${popupId}-trigger-${anonymousTriggers.current++}`;
		return store.registerTrigger(id, element, trigger?.payload);
	}, [popupId, store]);
	const defaultTriggerRef = useRef(defaultTriggerId);
	useIsoLayoutEffect(() => {
		if (defaultTriggerRef.current != null && store.getState().activeTriggerId === null) store.setActiveTrigger(defaultTriggerRef.current);
	}, [store]);
	useIsoLayoutEffect(() => {
		if (triggerIdProp !== void 0) store.setActiveTrigger(triggerIdProp);
	}, [store, triggerIdProp]);
	useIsoLayoutEffect(() => {
		if (open || !presence.mounted) setHoldOnExit(false);
	}, [open, presence.mounted]);
	const unmount = useStableCallback(() => {
		if (presence.unmount()) store.setActiveTrigger(null);
	});
	const closeImperatively = useStableCallback(() => {
		setOpen(false, createChangeEventDetails("imperative-action"));
	});
	useImperativeHandle(actionsRef, () => ({
		unmount,
		close: closeImperatively
	}), [unmount, closeImperatively]);
	const setPopupElementLive = useCallback((element) => {
		live.current.popup = element;
		setPopupElement(element);
	}, []);
	const setPositionerElementLive = useCallback((element) => {
		live.current.positioner = element;
		setPositionerElement(element);
	}, []);
	const triggerElement = (activeId !== null ? stored.triggers.get(activeId)?.element : void 0) ?? registered[0] ?? null;
	const payloadValue = stored.payload?.value;
	const activeRecordId = activeId !== null && stored.triggers.has(activeId) ? activeId : null;
	const transitionStatus = transitionStatusOfPresence(presence.state);
	const instantType = transitionStatus === "ending" && openReason === "none" || transitionStatus !== "ending" && instantOverride ? "delay" : instant;
	return useMemo(() => ({
		kind,
		open,
		mounted: presence.mounted,
		presence,
		transitionStatus,
		setOpen,
		openReason,
		openMethod,
		pointerTypeRef,
		instantType,
		triggerElement,
		triggers: registered,
		registerTrigger,
		triggerId: activeRecordId,
		payload: payloadValue,
		store,
		unmount,
		popupElement,
		setPopupElement: setPopupElementLive,
		positionerElement,
		setPositionerElement: setPositionerElementLive,
		regions,
		popupId,
		titleId,
		setTitleId,
		descriptionId,
		setDescriptionId,
		sideRef,
		setInstantOverride,
		controlled,
		hasViewport,
		setHasViewport
	}), [
		kind,
		open,
		presence,
		transitionStatus,
		setOpen,
		openReason,
		openMethod,
		instantType,
		triggerElement,
		registered,
		registerTrigger,
		activeRecordId,
		payloadValue,
		store,
		unmount,
		popupElement,
		setPopupElementLive,
		positionerElement,
		setPositionerElementLive,
		regions,
		popupId,
		titleId,
		descriptionId,
		controlled,
		hasViewport
	]);
}
function methodOf(details, keyboardClick, pointerType) {
	if (details.reason === "trigger-focus") return "keyboard";
	if (details.reason === "input-change") return "keyboard";
	if (details.reason === "trigger-hover") return "mouse";
	if (details.reason === "list-navigation") return "keyboard";
	if (details.reason !== "trigger-press" && details.reason !== "input-press") return null;
	if (keyboardClick) return "keyboard";
	return pointerType === "touch" || pointerType === "pen" ? pointerType : "mouse";
}
//#endregion
export { PopupRootProvider, usePopupRoot, usePopupRootContext, usePopupRootContextOptional };
