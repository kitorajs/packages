"use client";
import { createPopupHandleStore } from "../../core/popup-handle.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { useStableCallback } from "../useStableCallback.js";
import * as React from "react";
//#region src/react/popup/handle.ts
var PopupHandle = class {
	/** Internal store holding the popup's shared state. */
	store;
	kind;
	constructor(kind) {
		this.kind = kind;
		this.store = createPopupHandleStore();
	}
	/**
	* Opens the popup and associates it with the trigger that has the given id (a Trigger rendered with this handle). Call it from an event
	* handler or an effect, not while rendering. Throws when no trigger has that id.
	*/
	open(triggerId) {
		this.store.openFromTrigger(triggerId);
	}
	/** Closes the popup. */
	close() {
		this.store.request(false);
	}
	/** Whether the popup is open. */
	get isOpen() {
		return this.store.getState().open;
	}
};
/** Renders a Root's children, calling them with the payload when they are a function. */
function renderPayloadChildren(children, payload) {
	return typeof children === "function" ? children({ payload }) : children;
}
/** The store a Root uses: the handle's when it has one, else one of its own that lives as long as it does. */
function usePopupStore(handle, kind) {
	const own = React.useRef(null);
	if (handle && handle.kind !== kind) throw new Error(`kitora: a ${handle.kind} handle was given to a ${kind} part. Create the handle with the same family's createHandle().`);
	if (handle) return handle.store;
	own.current ??= createPopupHandleStore();
	return own.current;
}
/**
* Subscribes a Root to what it renders with: the triggers, the active trigger, the payload's value and whether it is a detached one.
* A change to anything else (the binding the Root itself attaches on mount, the open state it publishes) keeps the snapshot it last
* rendered with, so it does not re-render: a store change between a render and its commit makes React re-render the subscriber
* synchronously, and a page with many closed popups (a menu per grid row) paid for one such re-render per popup on mount
*. The `binding` and `open` of the returned snapshot can therefore be stale; read them from the store.
*/
function usePopupStoreState(store) {
	const read = React.useMemo(() => {
		let shown = null;
		return () => {
			const next = store.getState();
			if (shown !== null && next.triggers === shown.triggers && next.activeTriggerId === shown.activeTriggerId && next.detachedPayload === shown.detachedPayload && next.payload?.value === shown.payload?.value) return shown;
			shown = next;
			return next;
		};
	}, [store]);
	return React.useSyncExternalStore(store.subscribe, read, read);
}
/**
* A Root publishes itself into its store: what a detached trigger reads (`host`) and how a request to open or close is applied. Call it
* from the Root with the values the parts below it read from context.
*/
function usePublishPopupHost(store, host, open, request) {
	const stableRequest = useStableCallback(request);
	const binding = React.useMemo(() => ({
		host,
		request: stableRequest
	}), [host, stableRequest]);
	const attached = React.useRef(null);
	useIsoLayoutEffect(() => {
		attached.current = binding;
		store.setBinding(binding);
	}, [store, binding]);
	useIsoLayoutEffect(() => {
		store.publishOpen(open);
	});
	useIsoLayoutEffect(() => () => {
		if (attached.current) store.setBinding(null, attached.current);
	}, [store]);
}
const NO_SUBSCRIPTION = () => () => {};
const NO_BINDING = () => null;
/**
* Finds the store and the Root's published values for a Trigger: the handle's when it was given one, else the surrounding Root's (a
* trigger with neither is a mistake). `contextStore` is the Root's own store from context, null outside any Root.
*
* A trigger inside the Root it was given the handle of reads the Root through context like any contained trigger, so it renders the same
* before and after the Root's binding arrives; only a trigger outside the Root reads the binding from the store, and it subscribes to
* nothing else (not the registry, not the open state). A trigger with no handle subscribes to nothing at all.
*/
function useResolvedTrigger(handle, contextStore, contextHost, kind, part) {
	if (handle && handle.kind !== kind) throw new Error(`kitora: a ${handle.kind} handle was given to <${part}>. Create the handle with the same family's createHandle().`);
	const store = handle ? handle.store : contextStore;
	if (!store) throw new Error(`kitora: <${part}> must be used within its Root, or be given a \`handle\`.`);
	const detachedStore = handle !== void 0 && !(contextStore !== null && contextStore === store) ? handle.store : null;
	const binding = React.useSyncExternalStore(detachedStore ? detachedStore.subscribe : NO_SUBSCRIPTION, detachedStore ? () => detachedStore.getState().binding : NO_BINDING, NO_BINDING);
	return {
		store,
		host: detachedStore ? binding?.host ?? null : contextHost
	};
}
/** Registers a trigger's element and payload in the store, and keeps the payload current. The id is the trigger's `id`. */
function useTriggerRegistration(store, id, element, payload) {
	const latest = React.useRef(payload);
	latest.current = payload;
	useIsoLayoutEffect(() => element ? store.registerTrigger(id, element, latest.current) : void 0, [
		store,
		id,
		element
	]);
	useIsoLayoutEffect(() => {
		if (element) store.setTriggerPayload(id, payload);
	}, [
		store,
		id,
		element,
		payload
	]);
}
//#endregion
export { PopupHandle, renderPayloadChildren, usePopupStore, usePopupStoreState, usePublishPopupHost, useResolvedTrigger, useTriggerRegistration };
