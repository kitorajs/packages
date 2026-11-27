"use client";
import { layerBehavior, outsidePressDismisses } from "../../core/dialog.js";
import { openMethodOf } from "../../core/open-change.js";
import { composedContains } from "../../dom/tabbable.js";
import { capturePagePortals, isInLaterPortal } from "../../dom/page-portals.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { LayerParentProvider, useDismissLayer } from "../dismiss-layer.js";
import "../portal.js";
import { usePresence } from "../presence.js";
import { useScrollLock } from "../scroll-lock.js";
import { useStableCallback } from "../useStableCallback.js";
import { useId as useId$1 } from "../useId.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { useControlled } from "../useControlled.js";
import "../shield.js";
import { PopupHandle, renderPayloadChildren, usePopupStore, usePopupStoreState, usePublishPopupHost } from "../popup/handle.js";
import { DialogRootContext } from "./context.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/dialog/DialogRoot.tsx
/**
* Connects a `Dialog.Root` (or `AlertDialog.Root`, `Drawer.Root`) with triggers that sit elsewhere in the tree, and opens it from code.
* Create it with `Dialog.createHandle()`.
*/
var DialogHandle = class extends PopupHandle {
	constructor() {
		super("dialog");
	}
	/** Opens the dialog and associates it with the trigger that has this id; `null` opens it with no trigger. */
	open(triggerId) {
		if (triggerId === null) this.store.request(true);
		else super.open(triggerId);
	}
	/** Opens the dialog with `payload` and no trigger association. */
	openWithPayload(payload) {
		this.store.openWithPayload(payload);
	}
};
/** Creates a handle to connect a `Dialog.Root` with detached `Dialog.Trigger`s. */
function createDialogHandle() {
	return new DialogHandle();
}
/** How a close was made, from the event that caused it (a key, a pointer's type, a click with no pointer). */
function methodOfEvent(event) {
	if (!event) return "";
	if (event.type.startsWith("key")) return "keyboard";
	const pointerType = event.pointerType;
	if (event.type === "click" || pointerType) return openMethodOf(pointerType, event.detail);
	return "";
}
function DialogRootBase(props) {
	const { children, open: openProp, defaultOpen = false, modal = true, onOpenChange, onOpenChangeComplete, disablePointerDismissal = false, layerId, keepInteractive, triggerId: triggerIdProp, defaultTriggerId, actionsRef, handle, role, isDrawer, closeWatcher = true } = props;
	const parent = React.useContext(DialogRootContext);
	const nested = parent !== null;
	const behavior = React.useMemo(() => layerBehavior(modal), [modal]);
	const [open, setOpenState] = useControlled({
		controlled: openProp,
		default: defaultOpen,
		name: isDrawer ? "Drawer" : role === "alertdialog" ? "AlertDialog" : "Dialog",
		state: "open"
	});
	const notify = useStableCallback(onOpenChange);
	const openMethod = React.useRef("");
	const closeMethod = React.useRef("");
	const triggerRef = React.useRef(null);
	const backdropRef = React.useRef(null);
	const outsidePressSuspended = React.useRef(false);
	const popupRef = React.useRef(null);
	const [popupEl, setPopupElState] = React.useState(null);
	const setPopupEl = React.useCallback((el) => {
		popupRef.current = el;
		setPopupElState(el);
	}, []);
	const [viewportEl, setViewportEl] = React.useState(null);
	const [titleId, setTitleId] = React.useState(void 0);
	const [descriptionId, setDescriptionId] = React.useState(void 0);
	const popupId = useId$1();
	const [holdOnExit, setHoldOnExit] = React.useState(false);
	const store = usePopupStore(handle, "dialog");
	const stored = usePopupStoreState(store);
	const triggerIdControlled = triggerIdProp !== void 0;
	const setOpen = useStableCallback((next, reason, event, trigger) => {
		let preventUnmount = false;
		const details = Object.assign(createChangeEventDetails(reason, event, trigger ?? (next ? void 0 : triggerRef.current ?? void 0)), { preventUnmountOnClose() {
			preventUnmount = true;
		} });
		if (!next) closeMethod.current = methodOfEvent(event);
		notify(next, details);
		if (details.isCanceled) return false;
		if (next && trigger && !triggerIdControlled) {
			const id = store.triggerIdOf(trigger);
			if (id !== null) store.setActiveTrigger(id);
		}
		setHoldOnExit(!next && preventUnmount);
		setOpenState(next);
		return true;
	});
	const presence = usePresence(open, {
		onOpenChangeComplete,
		holdOnExit
	});
	const defaultTriggerRef = React.useRef(defaultTriggerId);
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
		setOpen(false, "imperative-action");
	});
	React.useImperativeHandle(actionsRef, () => ({
		unmount,
		close: closeImperatively
	}), [unmount, closeImperatively]);
	const activeTriggerId = triggerIdControlled ? triggerIdProp : stored.activeTriggerId;
	const soleTriggerId = stored.triggers.size === 1 && !stored.detachedPayload ? [...stored.triggers.keys()][0] ?? null : null;
	const currentTriggerId = activeTriggerId !== null && stored.triggers.has(activeTriggerId) ? activeTriggerId : soleTriggerId;
	const payloadValue = stored.payload?.value;
	const pagePortals = React.useRef(null);
	useIsoLayoutEffect(() => {
		if (open && popupEl) pagePortals.current = capturePagePortals(popupEl.ownerDocument);
	}, [open, popupEl]);
	const laterPortal = React.useCallback((node) => isInLaterPortal(node, pagePortals.current), []);
	const [nestedDialogs, setNestedDialogs] = React.useState(0);
	const [nestedDrawers, setNestedDrawers] = React.useState(0);
	const layer = useDismissLayer({
		open,
		id: layerId,
		document: popupEl?.ownerDocument,
		elements: () => [popupRef.current, triggerRef.current],
		escapeKey: true,
		closeWatcher: isDrawer && closeWatcher && nestedDialogs === 0,
		outsidePress: !disablePointerDismissal,
		focusOut: behavior.focusOutDismisses && !disablePointerDismissal,
		ignoreOutside: (target) => outsidePressSuspended.current || laterPortal(target) || !outsidePressDismisses(modal, {
			onBackdrop: target === backdropRef.current || target.hasAttribute("data-kitora-shield"),
			containsPopup: popupRef.current !== null && composedContains(target, popupRef.current),
			isPortalNode: target.hasAttribute("data-kitora-portal")
		}),
		onDismiss: (reason, event) => setOpen(false, reason === "escape" ? "escape-key" : reason === "close-watcher" ? "close-watcher" : reason === "focus-out" ? "focus-out" : "outside-press", event)
	});
	useScrollLock(open && behavior.lockScroll, popupEl);
	const onNestedOpen = React.useCallback((dialogs, drawers) => {
		setNestedDialogs(dialogs);
		setNestedDrawers(drawers);
	}, []);
	const onNestedClose = React.useCallback(() => {
		setNestedDialogs(0);
		setNestedDrawers(0);
	}, []);
	const parentOpen = parent?.onNestedOpen;
	const parentClose = parent?.onNestedClose;
	React.useEffect(() => {
		if (parentOpen && open) parentOpen(nestedDialogs + 1, nestedDrawers + (isDrawer ? 1 : 0));
		if (parentClose && !open) parentClose();
		return () => {
			if (parentClose && open) parentClose();
		};
	}, [
		isDrawer,
		open,
		nestedDialogs,
		nestedDrawers,
		parentOpen,
		parentClose
	]);
	const value = React.useMemo(() => ({
		open,
		setOpen,
		modal,
		behavior,
		disablePointerDismissal,
		role,
		nested,
		isDrawer,
		nestedOpenDialogCount: nestedDialogs,
		nestedOpenDrawerCount: nestedDrawers,
		presence,
		mounted: presence.mounted,
		layer,
		popupEl,
		setPopupEl,
		viewportEl,
		setViewportEl,
		backdropRef,
		outsidePressSuspended,
		triggerRef,
		popupId,
		keepInteractive,
		isInLaterPortal: laterPortal,
		titleId,
		setTitleId,
		descriptionId,
		setDescriptionId,
		openMethod,
		closeMethod,
		onNestedOpen,
		onNestedClose,
		store,
		triggerId: currentTriggerId,
		payload: payloadValue
	}), [
		store,
		currentTriggerId,
		payloadValue,
		open,
		setOpen,
		modal,
		behavior,
		disablePointerDismissal,
		role,
		nested,
		isDrawer,
		nestedDialogs,
		nestedDrawers,
		presence,
		layer,
		popupEl,
		setPopupEl,
		viewportEl,
		popupId,
		keepInteractive,
		laterPortal,
		titleId,
		descriptionId,
		onNestedOpen,
		onNestedClose
	]);
	usePublishPopupHost(store, value, open, (next, trigger) => {
		if (next && trigger) {
			triggerRef.current = trigger;
			openMethod.current = "";
		}
		return setOpen(next, "imperative-action", void 0, trigger ?? void 0);
	});
	return /* @__PURE__ */ jsx(DialogRootContext, {
		value,
		children: /* @__PURE__ */ jsx(LayerParentProvider, {
			layer,
			children: renderPayloadChildren(children, payloadValue)
		})
	});
}
/** Groups all parts of the dialog. Renders no element of its own. */
function DialogRoot(props) {
	return /* @__PURE__ */ jsx(DialogRootBase, {
		...props,
		role: "dialog",
		isDrawer: false
	});
}
if (process.env.NODE_ENV !== "production") DialogRoot.displayName = "DialogRoot";
//#endregion
export { DialogHandle, DialogRoot, DialogRootBase, createDialogHandle };
